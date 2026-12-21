from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.order_item import OrderItemCreate


class OrderCustomerCreate(BaseModel):
    name: str = Field(min_length=1, max_length=150)
    email: str = Field(min_length=1, max_length=150)
    phone: str = Field(min_length=1, max_length=30)
    address: str = Field(min_length=1, max_length=255)
    city: str = Field(min_length=1, max_length=100)
    payment: str = Field(min_length=1, max_length=30)


class OrderCreate(BaseModel):
    customer: OrderCustomerCreate
    items: list[OrderItemCreate] = Field(min_length=1)


class OrderItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: int
    product_name: str
    quantity: int
    unit_price: float


class OrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    order_number: str
    customer_name: str
    customer_email: str
    customer_phone: str
    shipping_address: str
    shipping_city: str
    payment_method: str
    subtotal: float
    shipping: float
    total: float
    status: str
    created_at: datetime
    items: list[OrderItemResponse]


class OrderListResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    order_number: str
    subtotal: float
    shipping: float
    total: float
    status: str
    created_at: datetime
