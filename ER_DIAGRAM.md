# ER Diagram - Rental Property Management System

## Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ ROLE : "has"
    USER ||--o{ PROPERTY : "owns"
    USER ||--o{ NOTIFICATION : "receives"
    USER ||--o{ DOCUMENT : "uploads"
    
    PROPERTY ||--o{ UNIT : "contains"
    PROPERTY ||--o{ MAINTENANCE : "has"
    PROPERTY ||--o{ DOCUMENT : "attached"
    
    UNIT ||--o{ LEASE : "subject_of"
    UNIT ||--o{ MAINTENANCE : "requires"
    UNIT ||--o{ DOCUMENT : "attached"
    
    TENANT ||--o{ LEASE : "signs"
    TENANT ||--o{ PAYMENT : "makes"
    TENANT ||--o{ MAINTENANCE : "requests"
    TENANT ||--o{ DOCUMENT : "provides"
    TENANT ||--o{ NOTIFICATION : "receives"
    
    LEASE ||--o{ PAYMENT : "generates"
    LEASE ||--o{ DOCUMENT : "requires"
    
    PAYMENT ||--o{ NOTIFICATION : "triggers"
    
    MAINTENANCE ||--o{ DOCUMENT : "attached"
    MAINTENANCE ||--o{ NOTIFICATION : "triggers"
    
    ROLE ||--o{ PERMISSION : "contains"
    DOCUMENT ||--o{ NOTIFICATION : "references"
```

## Entity Definitions

### USER
Represents system users with different roles
- **id** (PK): Unique identifier
- **email**: Email address (unique)
- **password**: Hashed password
- **first_name**: First name
- **last_name**: Last name
- **phone**: Contact number
- **avatar**: Profile picture
- **is_active**: Account status
- **created_at**: Registration timestamp
- **updated_at**: Last update timestamp
- **FK: role_id**: References ROLE

### ROLE
Defines user roles with permission levels
- **id** (PK): Unique identifier
- **name**: Role name (Admin, Landlord, Tenant, Maintenance Staff)
- **description**: Role description
- **is_active**: Active status
- **created_at**: Creation timestamp

### PERMISSION
Defines granular permissions for roles
- **id** (PK): Unique identifier
- **name**: Permission name
- **description**: Permission description
- **FK: role_id**: References ROLE

### PROPERTY
Represents rental properties owned by landlords
- **id** (PK): Unique identifier
- **name**: Property name/address
- **address**: Full address
- **city**: City
- **state**: State/Province
- **zip_code**: Postal code
- **property_type**: Type (Apartment, House, Commercial)
- **total_units**: Number of units
- **description**: Property details
- **amenities**: List of amenities
- **image_url**: Property photo
- **is_active**: Active status
- **created_at**: Creation timestamp
- **FK: user_id**: References USER (landlord owner)

### UNIT
Represents individual rental units within properties
- **id** (PK): Unique identifier
- **property_id** (FK): References PROPERTY
- **unit_number**: Unit identifier
- **unit_type**: Type (Studio, 1BR, 2BR, etc.)
- **bedrooms**: Number of bedrooms
- **bathrooms**: Number of bathrooms
- **area_sqft**: Square footage
- **rent_amount**: Monthly rent
- **deposit_amount**: Security deposit
- **status**: Status (Available, Occupied, Maintenance, Reserved)
- **features**: Amenities/features
- **image_url**: Unit photo
- **created_at**: Creation timestamp
- **updated_at**: Last update timestamp

### TENANT
Represents individuals renting units
- **id** (PK): Unique identifier
- **first_name**: First name
- **last_name**: Last name
- **email**: Email address
- **phone**: Phone number
- **date_of_birth**: Birth date
- **ssn**: Social Security number (encrypted)
- **employment_status**: Employment info
- **annual_income**: Annual income
- **credit_score**: Credit score
- **emergency_contact**: Emergency contact info
- **documents**: Associated documents
- **status**: Status (Active, Inactive, Blacklisted)
- **created_at**: Creation timestamp
- **updated_at**: Last update timestamp

### LEASE
Represents rental agreements between tenants and units
- **id** (PK): Unique identifier
- **tenant_id** (FK): References TENANT
- **unit_id** (FK): References UNIT
- **start_date**: Lease commencement date
- **end_date**: Lease expiration date
- **monthly_rent**: Monthly rent amount
- **deposit_amount**: Deposit paid
- **lease_term**: Term length (months)
- **status**: Status (Active, Expired, Terminated, Renewed)
- **renewal_count**: Number of renewals
- **terms_conditions**: Lease terms
- **created_at**: Creation timestamp
- **updated_at**: Last update timestamp

### PAYMENT
Records rental payment transactions
- **id** (PK): Unique identifier
- **lease_id** (FK): References LEASE
- **tenant_id** (FK): References TENANT
- **amount**: Payment amount
- **payment_date**: Date of payment
- **due_date**: Due date
- **status**: Status (Pending, Completed, Late, Overdue)
- **payment_method**: Method (Bank Transfer, Card, Check, Cash)
- **transaction_id**: External transaction reference
- **notes**: Payment notes
- **created_at**: Creation timestamp
- **verified_at**: Verification timestamp

### MAINTENANCE
Tracks maintenance requests and work orders
- **id** (PK): Unique identifier
- **property_id** (FK): References PROPERTY
- **unit_id** (FK): References UNIT (optional)
- **tenant_id** (FK): References TENANT (who requested)
- **assigned_to**: Assigned staff user_id
- **category**: Category (Plumbing, Electrical, HVAC, Appliance, etc.)
- **priority**: Priority level (Low, Medium, High, Emergency)
- **description**: Issue description
- **status**: Status (Pending, In Progress, Completed, Closed)
- **estimated_cost**: Estimated repair cost
- **actual_cost**: Actual repair cost
- **requested_date**: When request was made
- **scheduled_date**: Scheduled work date
- **completed_date**: When completed
- **notes**: Work notes
- **created_at**: Creation timestamp
- **updated_at**: Last update timestamp

### DOCUMENT
Stores documents related to properties, leases, tenants, etc.
- **id** (PK): Unique identifier
- **title**: Document title
- **file_name**: Original filename
- **file_path**: Storage path
- **file_size**: Size in bytes
- **file_type**: MIME type
- **document_type**: Category (Lease, ID, Proof of Income, Invoice, etc.)
- **entity_type**: What it relates to (Property, Unit, Tenant, Lease)
- **entity_id**: ID of related entity
- **uploaded_by** (FK): References USER
- **is_public**: Visibility flag
- **expires_at**: Expiration date
- **created_at**: Upload timestamp
- **updated_at**: Last update timestamp

### NOTIFICATION
System notifications for users
- **id** (PK): Unique identifier
- **user_id** (FK): References USER
- **title**: Notification title
- **message**: Notification message
- **type**: Type (Payment Due, Maintenance, Document, System)
- **related_entity_type**: Related entity (Lease, Payment, Maintenance)
- **related_entity_id**: ID of related entity
- **is_read**: Read status
- **created_at**: Creation timestamp
- **read_at**: When marked as read

## Relationships Summary

| From | To | Relationship | Cardinality |
|------|----|-----------|----|
| USER | ROLE | has | One-to-Many |
| USER | PROPERTY | owns | One-to-Many |
| USER | NOTIFICATION | receives | One-to-Many |
| USER | DOCUMENT | uploads | One-to-Many |
| PROPERTY | UNIT | contains | One-to-Many |
| PROPERTY | MAINTENANCE | has | One-to-Many |
| PROPERTY | DOCUMENT | attached | One-to-Many |
| UNIT | LEASE | subject_of | One-to-Many |
| UNIT | MAINTENANCE | requires | One-to-Many |
| UNIT | DOCUMENT | attached | One-to-Many |
| TENANT | LEASE | signs | One-to-Many |
| TENANT | PAYMENT | makes | One-to-Many |
| TENANT | MAINTENANCE | requests | One-to-Many |
| TENANT | DOCUMENT | provides | One-to-Many |
| TENANT | NOTIFICATION | receives | One-to-Many |
| LEASE | PAYMENT | generates | One-to-Many |
| LEASE | DOCUMENT | requires | One-to-Many |
| PAYMENT | NOTIFICATION | triggers | One-to-Many |
| MAINTENANCE | DOCUMENT | attached | One-to-Many |
| MAINTENANCE | NOTIFICATION | triggers | One-to-Many |
| ROLE | PERMISSION | contains | One-to-Many |

## Key Features

- **Role-Based Access Control**: Users assigned to roles with specific permissions
- **Property Portfolio**: Landlords manage multiple properties with multiple units
- **Lease Management**: Track tenant-unit assignments with lease terms
- **Payment Tracking**: Record and verify all rent payments
- **Maintenance Workflow**: Request, assign, and track maintenance work
- **Document Management**: Store important documents with expiration tracking
- **Notification System**: Automated alerts for payments, maintenance, and system events
- **Audit Trail**: All entities have created_at/updated_at timestamps
