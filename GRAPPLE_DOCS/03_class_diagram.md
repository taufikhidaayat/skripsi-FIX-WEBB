# CLASS DIAGRAM - SISTEM E-COMMERCE

## Class Diagram Lengkap

```mermaid
classDiagram
    direction TB

    class User {
        +UUID id
        +String name
        +String email
        +String password
        +Role role
        +String address
        +Date birthDate
        +String phone
        +Gender gender
        +Boolean isActive
        +Boolean isVerified
        +String profileImageUrl
        +String languagePreference
        +Float latitude
        +Float longitude
        +Date lastLoginAt
        +String verificationToken
        +String resetToken
        +register()
        +login()
        +verifyEmail()
        +resetPassword()
        +updateProfile()
    }

    class UserAddress {
        +UUID id
        +UUID userId
        +String label
        +String recipientName
        +String phone
        +String address
        +Float latitude
        +Float longitude
        +Boolean isDefault
        +setAsDefault()
    }

    class Product {
        +UUID id
        +String name
        +String description
        +Float price
        +Float discountPrice
        +Float discountPercentage
        +Float bulkDiscountPrice
        +Int minQuantityForDiscount
        +Int stock
        +String imageUrl
        +String unit
        +String code
        +Float averageRating
        +Int ratingCount
        +Float weight
        +String weightUnit
        +Decimal purchasePrice
        +UUID categoryId
        +UUID brandId
        +updateStock()
        +calculateDiscount()
        +updateRating()
    }

    class Category {
        +UUID id
        +String name
        +String description
        +getProducts()
    }

    class Brand {
        +UUID id
        +String name
        +String description
        +String logoUrl
        +getProducts()
    }

    class CartItem {
        +UUID id
        +UUID userId
        +UUID productId
        +Int quantity
        +String priceType
        +updateQuantity()
        +getSubtotal()
    }

    class Order {
        +UUID id
        +String orderId
        +UUID userId
        +OrderStatus orderStatus
        +PaymentStatus paymentStatus
        +PaymentMethod paymentMethod
        +Decimal totalPrice
        +Decimal amountPaid
        +OrderType orderType
        +String deliveryAddress
        +String deliveryPhone
        +Float deliveryLatitude
        +Float deliveryLongitude
        +Float deliveryDistance
        +String deliveryProofUrl
        +String note
        +Date deliveredAt
        +cancel()
        +updateStatus()
        +addHistory()
    }

    class OrderItem {
        +UUID id
        +UUID orderId
        +UUID productId
        +Int quantity
        +Decimal subtotal
        +String productName
        +Decimal priceAtOrder
        +String priceType
        +String productImageUrl
        +Boolean isReviewed
    }

    class OrderHistory {
        +UUID id
        +UUID orderId
        +String status
        +String note
        +Date createdAt
    }

    class Payment {
        +UUID id
        +UUID orderId
        +PaymentStatus paymentStatus
        +String paymentProof
        +String transactionId
        +Date paidAt
        +verify()
        +reject()
    }

    class ProductRating {
        +UUID id
        +UUID productId
        +UUID userId
        +UUID orderItemId
        +Int rating
        +String comment
        +Boolean isPublic
    }

    class BankAccount {
        +UUID id
        +String bankName
        +String bankAccountNumber
        +String accountHolder
        +Boolean isActive
        +UUID qrisMediaId
    }

    class Media {
        +UUID id
        +String filename
        +String url
        +String mimeType
        +Int size
        +upload()
        +delete()
    }

    class Announcement {
        +UUID id
        +String title
        +String content
        +Boolean isActive
        +Date startDate
        +Date endDate
        +isCurrentlyActive()
    }

    class StoreSettings {
        +UUID id
        +String storeName
        +String storeAddress
        +Float storeLatitude
        +Float storeLongitude
        +Float maxDeliveryRadius
        +Float minPurchaseDelivery
        +validateDeliveryArea()
    }

    class Distributor {
        +UUID id
        +String name
        +Date transactionDate
        +Decimal amount
        +String note
    }

    class Expense {
        +UUID id
        +String name
        +Int quantity
        +Decimal unitPrice
        +Decimal totalPrice
        +Date transactionDate
        +String note
    }

    class EmailLog {
        +String id
        +String email
        +String type
        +String status
        +String error
        +Date createdAt
    }

    %% Enumerations
    class Role {
        <<enumeration>>
        USER
        ADMIN
    }

    class OrderStatus {
        <<enumeration>>
        PENDING
        PAID
        PROCESSING
        READY_FOR_PICKUP
        SHIPPED
        ON_DELIVERY
        DELIVERED
        DELIVERY_FAILED
        COMPLETED
        CANCELLED
    }

    class PaymentStatus {
        <<enumeration>>
        UNPAID
        PENDING
        CONFIRMED
        FAILED
        CANCELLED
        REJECTED
    }

    class PaymentMethod {
        <<enumeration>>
        BANK_TRANSFER
        QRIS
        COD
    }

    class OrderType {
        <<enumeration>>
        PICKUP
        DELIVERY
    }

    class Gender {
        <<enumeration>>
        MALE
        FEMALE
        OTHER
    }

    %% Relationships
    User "1" --> "0..*" UserAddress : has
    User "1" --> "0..*" CartItem : has
    User "1" --> "0..*" Order : places
    User "1" --> "0..*" ProductRating : writes

    Product "1" --> "0..*" CartItem : added to
    Product "1" --> "0..*" OrderItem : included in
    Product "1" --> "0..*" ProductRating : receives
    Product "0..*" --> "0..1" Category : belongs to
    Product "0..*" --> "0..1" Brand : belongs to

    Order "1" --> "1..*" OrderItem : contains
    Order "1" --> "0..*" OrderHistory : has
    Order "1" --> "0..1" Payment : has
    Order "0..*" --> "0..*" ProductRating : generates

    BankAccount "0..*" --> "0..1" Media : has QRIS
```

---

## Ringkasan Relasi Antar Kelas

| Kelas | Relasi | Kelas Lain |
|-------|--------|-----------|
| User | 1 ke banyak | UserAddress |
| User | 1 ke banyak | CartItem |
| User | 1 ke banyak | Order |
| User | 1 ke banyak | ProductRating |
| Product | banyak ke 1 | Category |
| Product | banyak ke 1 | Brand |
| Product | 1 ke banyak | CartItem |
| Product | 1 ke banyak | OrderItem |
| Product | 1 ke banyak | ProductRating |
| Order | 1 ke banyak | OrderItem |
| Order | 1 ke banyak | OrderHistory |
| Order | 1 ke 1 | Payment |
| BankAccount | banyak ke 1 | Media |
