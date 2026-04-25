# Use Case Diagram - Rental Property Management System

```mermaid
usecaseDiagram
    actor Administrator
    actor Landlord
    actor Tenant

    rectangle Authentication {
        usecase "Login" as UC1
        usecase "Register" as UC2
        usecase "Logout" as UC3
    }

    rectangle Dashboard {
        usecase "View Admin Dashboard" as UC4
        usecase "View Landlord Dashboard" as UC5
        usecase "View Tenant Dashboard" as UC6
    }

    rectangle User_Management {
        usecase "Manage Users" as UC7
        usecase "Assign Roles" as UC8
    }

    rectangle Property_Management {
        usecase "View Properties" as UC9
        usecase "Create Property" as UC10
        usecase "Edit Property" as UC11
        usecase "Delete Property" as UC12
    }

    rectangle Unit_Management {
        usecase "View Units" as UC13
        usecase "Create Unit" as UC14
        usecase "Edit Unit" as UC15
        usecase "Delete Unit" as UC16
    }

    rectangle Tenant_Management {
        usecase "View Tenants" as UC17
        usecase "Create Tenant" as UC18
        usecase "Edit Tenant" as UC19
        usecase "Delete Tenant" as UC20
    }

    rectangle Lease_Management {
        usecase "View Leases" as UC21
        usecase "Create Lease" as UC22
        usecase "Edit Lease" as UC23
        usecase "Terminate Lease" as UC24
        usecase "Renew Lease" as UC25
    }

    rectangle Payment_Management {
        usecase "View Payments" as UC26
        usecase "Create Payment" as UC27
        usecase "Verify Payment" as UC28
    }

    rectangle Maintenance {
        usecase "View Maintenance Requests" as UC29
        usecase "Create Maintenance Request" as UC30
        usecase "Assign Maintenance" as UC31
    }

    rectangle Documents {
        usecase "View Documents" as UC32
    }

    rectangle Reports {
        usecase "View Reports" as UC33
        usecase "Generate Occupancy Report" as UC34
        usecase "Generate Revenue Report" as UC35
        usecase "Generate Maintenance Report" as UC36
    }

    rectangle Notifications {
        usecase "View Notifications" as UC37
    }

    rectangle Settings {
        usecase "System Settings" as UC38
        usecase "Profile Settings" as UC39
    }

    rectangle Search {
        usecase "Global Search" as UC40
    }

    rectangle Portal {
        usecase "Access Tenant Portal" as UC41
        usecase "Access Landlord Portal" as UC42
    }

    Administrator --> UC1
    Administrator --> UC2
    Administrator --> UC3
    Administrator --> UC4
    Administrator --> UC7
    Administrator --> UC8
    Administrator --> UC9
    Administrator --> UC10
    Administrator --> UC11
    Administrator --> UC12
    Administrator --> UC13
    Administrator --> UC14
    Administrator --> UC15
    Administrator --> UC16
    Administrator --> UC17
    Administrator --> UC18
    Administrator --> UC19
    Administrator --> UC20
    Administrator --> UC21
    Administrator --> UC22
    Administrator --> UC23
    Administrator --> UC24
    Administrator --> UC25
    Administrator --> UC26
    Administrator --> UC27
    Administrator --> UC28
    Administrator --> UC29
    Administrator --> UC30
    Administrator --> UC31
    Administrator --> UC32
    Administrator --> UC33
    Administrator --> UC34
    Administrator --> UC35
    Administrator --> UC36
    Administrator --> UC37
    Administrator --> UC38
    Administrator --> UC39
    Administrator --> UC40

    Landlord --> UC1
    Landlord --> UC3
    Landlord --> UC5
    Landlord --> UC9
    Landlord --> UC10
    Landlord --> UC11
    Landlord --> UC12
    Landlord --> UC13
    Landlord --> UC14
    Landlord --> UC15
    Landlord --> UC16
    Landlord --> UC17
    Landlord --> UC18
    Landlord --> UC19
    Landlord --> UC20
    Landlord --> UC21
    Landlord --> UC22
    Landlord --> UC23
    Landlord --> UC24
    Landlord --> UC25
    Landlord --> UC26
    Landlord --> UC27
    Landlord --> UC28
    Landlord --> UC29
    Landlord --> UC30
    Landlord --> UC31
    Landlord --> UC32
    Landlord --> UC33
    Landlord --> UC34
    Landlord --> UC35
    Landlord --> UC36
    Landlord --> UC37
    Landlord --> UC39
    Landlord --> UC40
    Landlord --> UC42

    Tenant --> UC1
    Tenant --> UC3
    Tenant --> UC6
    Tenant --> UC21
    Tenant --> UC26
    Tenant --> UC27
    Tenant --> UC29
    Tenant --> UC30
    Tenant --> UC32
    Tenant --> UC37
    Tenant --> UC39
    Tenant --> UC41
```

## Actor Roles

### Administrator

- Full system access across all modules
- User and role management
- Complete property portfolio oversight
- All management and reporting capabilities

### Landlord

- Property and unit management
- Tenant and lease oversight
- Payment processing and verification
- Maintenance assignment and tracking
- Access to landlord-specific portal
- Reporting and analytics

### Tenant

- View assigned leases
- Make rent payments
- Submit maintenance requests
- Access tenant portal
- Profile and notification management
- Document access

## System Modules

1. **Authentication** - Login, registration, and logout
2. **Dashboard** - Role-specific dashboards with key metrics
3. **User Management** - User CRUD operations and role assignment
4. **Property Management** - Property CRUD and portfolio management
5. **Unit Management** - Individual unit management and status tracking
6. **Tenant Management** - Tenant information and lifecycle management
7. **Lease Management** - Lease creation, renewal, and termination
8. **Payment Management** - Rent payment processing and verification
9. **Maintenance** - Maintenance request tracking and assignment
10. **Documents** - Document storage and access
11. **Reports** - Analytics and reporting across multiple dimensions
12. **Notifications** - System alerts and messages
13. **Settings** - User and system configuration
14. **Search** - Global search functionality
15. **Portal** - Specialized interfaces for tenants and landlords
