"""ampliar datos de pedidos

Revision ID: 7950d681ec0f
Revises: 880c70c763a9
Create Date: 2026-12-14 15:45:04.317690

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '7950d681ec0f'
down_revision: Union[str, Sequence[str], None] = '880c70c763a9'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""

    # 1. Agregar las nuevas columnas permitiendo valores nulos temporalmente.
    op.add_column(
        'order_items',
        sa.Column('product_name', sa.String(length=150), nullable=True)
    )

    op.add_column(
        'orders',
        sa.Column('customer_name', sa.String(length=150), nullable=True)
    )
    op.add_column(
        'orders',
        sa.Column('customer_email', sa.String(length=150), nullable=True)
    )
    op.add_column(
        'orders',
        sa.Column('customer_phone', sa.String(length=30), nullable=True)
    )
    op.add_column(
        'orders',
        sa.Column('shipping_address', sa.String(length=255), nullable=True)
    )
    op.add_column(
        'orders',
        sa.Column('shipping_city', sa.String(length=100), nullable=True)
    )
    op.add_column(
        'orders',
        sa.Column('payment_method', sa.String(length=30), nullable=True)
    )
    op.add_column(
        'orders',
        sa.Column('subtotal', sa.Float(), nullable=True)
    )
    op.add_column(
        'orders',
        sa.Column('shipping', sa.Float(), nullable=True)
    )

    # 2. Completar los datos de los pedidos anteriores.
    op.execute("""
        UPDATE orders
        SET
            customer_name = 'Datos anteriores',
            customer_email = 'No disponible',
            customer_phone = 'No disponible',
            shipping_address = 'No disponible',
            shipping_city = 'No disponible',
            payment_method = 'No disponible',
            subtotal = total,
            shipping = 0
        WHERE customer_name IS NULL
    """)

    # 3. Recuperar el nombre de los productos de los pedidos anteriores.
    op.execute("""
        UPDATE order_items
        SET product_name = products.name
        FROM products
        WHERE order_items.product_id = products.id
          AND order_items.product_name IS NULL
    """)

    # Respaldo por si algún producto antiguo ya no tiene nombre disponible.
    op.execute("""
        UPDATE order_items
        SET product_name = 'Producto anterior'
        WHERE product_name IS NULL
    """)

    # 4. Convertir las columnas en obligatorias después de completar los datos.
    op.alter_column('order_items', 'product_name', nullable=False)

    op.alter_column('orders', 'customer_name', nullable=False)
    op.alter_column('orders', 'customer_email', nullable=False)
    op.alter_column('orders', 'customer_phone', nullable=False)
    op.alter_column('orders', 'shipping_address', nullable=False)
    op.alter_column('orders', 'shipping_city', nullable=False)
    op.alter_column('orders', 'payment_method', nullable=False)
    op.alter_column('orders', 'subtotal', nullable=False)
    op.alter_column('orders', 'shipping', nullable=False)


def downgrade() -> None:
    """Downgrade schema."""

    op.drop_column('orders', 'shipping')
    op.drop_column('orders', 'subtotal')
    op.drop_column('orders', 'payment_method')
    op.drop_column('orders', 'shipping_city')
    op.drop_column('orders', 'shipping_address')
    op.drop_column('orders', 'customer_phone')
    op.drop_column('orders', 'customer_email')
    op.drop_column('orders', 'customer_name')
    op.drop_column('order_items', 'product_name')
