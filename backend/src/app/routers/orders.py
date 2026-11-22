from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.order import Order
from app.models.order_item import OrderItem
from app.models.product import Product
from app.models.user import User
from app.schemas.order import OrderCreate, OrderListResponse, OrderResponse
from app.security import get_current_user

router = APIRouter(prefix="/orders", tags=["Pedidos"])


@router.post("/", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(
    order_data: OrderCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    order_items = []
    total = 0.0

    for item_data in order_data.items:
        product = db.scalar(
            select(Product).where(Product.id == item_data.product_id).with_for_update()
        )
        if not product or not product.is_active:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"El producto {item_data.product_id} no existe o está inactivo.",
            )

        if product.stock < item_data.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Stock insuficiente para el producto {product.name}.",
            )

        unit_price = product.price
        subtotal = unit_price * item_data.quantity
        total += subtotal

        product.stock -= item_data.quantity

        order_items.append(
            OrderItem(
                product_id=product.id,
                quantity=item_data.quantity,
                unit_price=unit_price,
            )
        )

    order = Order(
        user_id=current_user.id,
        order_number=f"NS-{uuid4().hex[:12].upper()}",
        total=round(total, 2),
        items=order_items,
    )

    try:
        db.add(order)
        db.commit()
        db.refresh(order)
    except Exception:
        db.rollback()
        raise

    return order


@router.get("/", response_model=list[OrderListResponse])
def get_orders(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    orders = db.scalars(
        select(Order)
        .where(Order.user_id == current_user.id)
        .order_by(Order.created_at.desc())
    ).all()

    return orders


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    order = db.scalar(
        select(Order).where(Order.id == order_id, Order.user_id == current_user.id)
    )

    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Pedido no encontrado"
        )

    return order
