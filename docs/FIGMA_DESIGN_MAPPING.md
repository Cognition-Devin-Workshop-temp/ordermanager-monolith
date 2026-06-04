# Figma Design → Angular Component Mapping

## Figma File

- **File:** Project Practice (`HeBguzrHK3k8KpWq1AsBrs`)
- **Page:** `0:1` (Practice)
- **Prototype:** [View Prototype](https://www.figma.com/proto/HeBguzrHK3k8KpWq1AsBrs/Project-Practice?node-id=4002-3273&t=4dEI9MaGPMentM32-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=4002%3A2998)

## Screen-to-Component Mapping

| Figma Frame (Node ID) | Screen Name | Angular Component | Route |
|---|---|---|---|
| `4002-2998` | User Management (list) | `OrderListComponent` | `/orders` |
| `4002-3273` | User Profile (detail) | `OrderDetailComponent` | `/orders/:id` |
| `4010-1895` | Create New Order | `OrderCreateComponent` | `/orders/create` |
| — (derived) | Product Catalog | `ProductListComponent` | `/products` |
| — (derived) | Customer Management | `CustomerListComponent` | `/customers` |
| — (derived) | Inventory Dashboard | `InventoryListComponent` | `/inventory` |

### Mapping Notes

The Figma design is titled "OdysseyONE" and centered on **User Management**. For the OrderManager application, the design patterns were **adapted** to the order management domain:

- **User Management table** → **Order Management table** (same layout: filters, checkbox selection, status badges, pagination, action menus)
- **User Profile form** → **Order Detail view** (same layout: breadcrumb, tabs, avatar area, two-column form fields, footer actions)
- **Create New Order form** → **Create Order form** (same layout: breadcrumb, accordion sections, form fields, notice banner)

Products, Customers, and Inventory screens were **derived** from the same table/list pattern shown in the User Management screen, with domain-appropriate columns and features.

## Design Tokens

### Colors

| Token | Hex | Usage |
|---|---|---|
| `--color-primary` | `#1b2a4a` | Top navigation bar background |
| `--color-accent` | `#1565c0` | Links, active states, primary buttons |
| `--color-bg` | `#f5f6fa` | Page background |
| `--color-surface` | `#ffffff` | Cards, sidebar, table background |
| `--color-border` | `#e0e0e0` | Borders, dividers |
| `--color-text-primary` | `#333333` | Headings, body text |
| `--color-text-secondary` | `#757575` | Labels, secondary text |

### Status Badge Colors

| Status | Background | Text |
|---|---|---|
| Active | `#e8f5e9` | `#2e7d32` |
| Pending | `#fff3e0` | `#e65100` |
| Locked | `#f3e5f5` | `#7b1fa2` |
| Suspended | `#ffebee` | `#c62828` |
| Shipped | `#e3f2fd` | `#1565c0` |
| Delivered | `#e8f5e9` | `#2e7d32` |
| Cancelled | `#ffebee` | `#c62828` |

### Typography

- **Font Family:** Inter, Roboto, Helvetica Neue, sans-serif
- **Page Title:** 24px, weight 600
- **Section Title:** 16px, weight 600
- **Body:** 14px, weight 400
- **Labels:** 12–13px, weight 500
- **Table Headers:** 13px, weight 600, secondary color

### Spacing

Based on a 4px grid system:
- `xs`: 4px, `sm`: 8px, `md`: 16px, `lg`: 24px, `xl`: 32px

### Layout

| Element | Value |
|---|---|
| Top bar height | 56px |
| Sidebar width (collapsed) | 56px |
| Sidebar width (expanded) | 200px |
| Border radius (cards) | 8px |
| Border radius (badges) | 12px |

## App Shell

### Top Navigation Bar
- Dark navy background (`#1b2a4a`)
- Hamburger menu toggle (expands/collapses sidebar)
- "OdysseyONE" brand text
- Search bar with "All" category dropdown
- Notification bell with badge count
- User avatar with name, role, and dropdown menu

### Sidebar
- Collapsed by default (icon-only, 56px wide)
- Expands to 200px with labels on hamburger click
- Navigation items: Orders, Products, Customers, Inventory, Settings
- Active item highlighted with blue accent and left border
- Tooltips shown when collapsed

## Deviations from Figma

| Area | Figma Design | Implementation | Reason |
|---|---|---|---|
| Domain | User Management | Order Management | Adapted to match the OrderManager backend domain |
| Navigation items | Home, Documents, Settings, Links, Clipboard, People, Settings | Orders, Products, Customers, Inventory, Settings | Matched to existing API endpoints |
| Additional screens | Only 3 screens in Figma | 6 screens total | Products, Customers, Inventory derived from same design patterns |
| Inventory page | Not in Figma | Summary cards + table | Added dashboard-style summary for inventory KPIs |
| User avatars | Circle with initials (profile photo upload) | Circle with initials only | No photo upload API available |
| Authentication fields | Federated/Non-federated auth options | Not included | Not applicable to order management domain |
