/**
 * Single source of truth for every list/form screen in the app.
 *
 * To wire this project to your actual Spring Boot controllers, the main
 * things you'll touch per entity are:
 *   - apiPath        the REST resource path (appended to NEXT_PUBLIC_API_URL)
 *   - columns[].key  must match the JSON field names your API returns
 *   - filters[].param  the query param your @RequestParam filter expects
 *   - formFields[].key must match the JSON field names your API expects on create/update
 *
 * Field types supported in columns: 'text' | 'number' | 'date' | 'currency' | 'badge'
 * Field types supported in filters: 'text' | 'date'
 * Field types supported in formFields: 'text' | 'number' | 'date' | 'select'
 */

import {
  Factory,
  ClipboardList,
  Users2,
  Building2,
  Cog,
  PenTool,
  UserCog,
  Banknote,
  Wallet,
} from 'lucide-react';

const STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
];

const ACTIVE_OPTIONS = [
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
];

export const entityConfig = {
  'daily-production': {
    slug: 'daily-production',
    label: 'Daily Production',
    icon: Factory,
    apiPath: '/daily-production',
    viewRoles: [],
    writeRoles: ['ADMIN', 'MANAGER'],
    columns: [
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'operator', label: 'Operator', type: 'text' },
      { key: 'machine', label: 'Machine', type: 'text' },
      { key: 'order', label: 'Order', type: 'text' },
      { key: 'hours', label: 'Hours', type: 'number' },
      { key: 'minutes', label: 'Minutes', type: 'number' },
      { key: 'quantity', label: 'Quantity', type: 'number' }
    ],
    filters: [
      { key: 'search', label: 'Search', type: 'text', param: 'search', placeholder: 'Operator, machine, design…' },
      { key: 'date', label: 'Date', type: 'date', param: 'date' },
    ],
    formFields: [
      { key: 'date', label: 'Production Date', type: 'date', required: true },
      { key: 'hours', label: 'Hours', type: 'number', required: true  },
      { key: 'minutes', label: 'Minutes', type: 'number', required: true  },
      { key: 'operator', label: 'Operator', type: 'select', required: true, optionsEndpoint: '/operators' },
      { key: 'machine', label: 'Machine', type: 'select', required: true, optionsEndpoint: '/machines' },
      { key: 'order', label: 'Order', type: 'select', required: true, optionsEndpoint: '/orders' },
      { key: 'quantity', label: 'Quantity', type: 'number', required: true }
    ],
  },

  orders: {
    slug: 'orders',
    label: 'Orders',
    icon: ClipboardList,
    apiPath: '/orders',
    viewRoles: [],
    writeRoles: ['ADMIN', 'MANAGER'],
    columns: [
      { key: 'code', label: 'Order #', type: 'text' },
      { key: 'customerName', label: 'Customer', type: 'text' },
      { key: 'date', label: 'Order Date', type: 'date' },
      { key: 'eta', label: 'Delivery Date', type: 'date' },
      { key: 'price', label: 'Unit Price', type: 'currency' },
      { key: 'qty', label: 'Quantity', type: 'number' }
    ],
    billing: true,
    filters: [
      { key: 'code', label: 'Order #', type: 'text', param: 'code', placeholder: 'Order #' },
      { key: 'customer', label: 'Customer', type: 'select', optionsEndpoint: '/customers' },
      {
        key: 'billed',
        label: 'Billing',
        type: 'select',
        options: [
          { value: 'true', label: 'Billed' },
          { value: 'false', label: 'Unbilled' },
        ],
      },
      { key: 'from', label: 'From Date', type: 'date' },
      { key: 'to', label: 'To Date', type: 'date' },
    ],
    formFields: [
      { key: 'code', label: 'Order Code', type: 'text', required: true },
      { key: 'description', label: 'Description', type: 'text', required: true },
      { key: 'customer', label: 'Customer', type: 'select', required: true, optionsEndpoint: '/customers' },
      { key: 'date', label: 'Order Date', type: 'date', required: true },
      { key: 'eta', label: 'Delivery Date', type: 'date', required: true },
      { key: 'qty', label: 'Quantity', type: 'number', required: true },
      { key: 'price', label: 'Amount (Rs.)', type: 'number', required: true },
      { key: 'design', label: 'Design', type: 'select', required: true, optionsEndpoint: '/designs' },
      { key: 'styleImage', label: 'Style Image URL', type: 'text', editOnly: true },
      { key: 'designImage', label: 'Design Image URL', type: 'text', editOnly: true },
      { key: 'finalImage', label: 'Final Image URL', type: 'text', editOnly: true },
      { key: 'damages', label: 'Damaged Count', type: 'number', editOnly: true },
      { key: 'discount', label: 'Discount (Rs.)', type: 'number', editOnly: true },
    ],
  },

  operators: {
    slug: 'operators',
    label: 'Operators',
    icon: Users2,
    apiPath: '/operators',
    viewRoles: [],
    writeRoles: ['ADMIN', 'MANAGER'],
    columns: [
      { key: 'name', label: 'Name', type: 'text' },
      { key: 'contact', label: 'Phone', type: 'text' },
      { key: 'state', label: 'Status', type: 'badge' }
    ],
    filters: [
      { key: 'name', label: 'Search', type: 'text', param: 'name', placeholder: 'Operator name' }
    ],
    formFields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'contact', label: 'Phone', type: 'number', required: true },
      { key: 'state', label: 'Status', type: 'select', options: ACTIVE_OPTIONS, required: true }
    ],
  },

  customers: {
    slug: 'customers',
    label: 'Customers',
    icon: Building2,
    apiPath: '/customers',
    viewRoles: [],
    writeRoles: ['ADMIN', 'MANAGER'],
    columns: [
      { key: 'name', label: 'Name', type: 'text' },
      { key: 'mobile', label: 'Contact', type: 'text' },
      { key: 'address', label: 'Address', type: 'text' },
      { key: 'outstanding', label: 'Outstanding Amount', type: 'number' },
      { key: 'state', label: 'Status', type: 'badge' },
    ],
    filters: [
      { key: 'name', label: 'Search', type: 'text', param: 'name', placeholder: 'Name' }
    ],
    formFields: [
      { key: 'name', label: 'Customer Name', type: 'text', required: true },
      { key: 'mobile', label: 'Contact', type: 'text', required: true },
      { key: 'address', label: 'Address', type: 'text' },
      { key: 'outstanding', label: 'Outstanding Amount', type: 'number', createOnly: true },
      { key: 'state', label: 'Status', type: 'select', options: ACTIVE_OPTIONS, required: true },
    ],
  },

  machines: {
    slug: 'machines',
    label: 'Machines',
    icon: Cog,
    apiPath: '/machines',
    viewRoles: [],
    writeRoles: ['ADMIN', 'MANAGER'],
    columns: [
      { key: 'code', label: 'Machine #', type: 'text' },
      { key: 'description', label: 'Type', type: 'text' },
      { key: 'heads', label: 'Heads', type: 'text' }
    ],
    filters: [

    ],
    formFields: [
      { key: 'code', label: 'Machine #', type: 'text', required: true },
      {
        key: 'description',
        label: 'Type',
        type: 'text',
        required: true
      },
      { key: 'heads', label: 'Heads', type: 'number' }
    ],
  },

  designs: {
    slug: 'designs',
    label: 'Designs',
    icon: PenTool,
    apiPath: '/designs',
    viewRoles: [],
    writeRoles: ['ADMIN', 'MANAGER'],
    columns: [
      { key: 'name', label: 'Name', type: 'text' },
      { key: 'description', label: 'Design description', type: 'text' },
      { key: 'stitches', label: 'Stitch Count', type: 'number' },
      { key: 'minPrice', label: 'Price Min', type: 'currency' },
      { key: 'maxPrice', label: 'Price Max', type: 'currency' }
    ],
    filters: [
      { key: 'name', label: 'Name', type: 'text', param: 'name', placeholder: 'Name…' }
    ],
    formFields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'description', label: 'Design description', type: 'text', required: true },
      { key: 'stitches', label: 'Stitch Count', type: 'number', required: true },
      { key: 'minPrice', label: 'Price Min', type: 'number' },
      { key: 'maxPrice', label: 'Price Max', type: 'number' },
      { key: 'designImage', label: 'Design Image URL', type: 'text', required: true },
    ],
  },

  users: {
    slug: 'users',
    label: 'Users',
    icon: UserCog,
    apiPath: '/users',
    viewRoles: ['ADMIN'],
    writeRoles: ['ADMIN'],
    columns: [
      { key: 'username', label: 'Username', type: 'text' },
      { key: 'role', label: 'Role', type: 'text' },
      { key: 'state', label: 'Status', type: 'badge' },
      { key: 'lastLogin', label: 'Last Login', type: 'date' },
    ],
    filters: [
      { key: 'search', label: 'Search', type: 'text', param: 'search', placeholder: 'Username…' },
    ],
    formFields: [
      { key: 'username', label: 'Username', type: 'text', required: true },
      // required when creating; leave blank while editing to keep the current password
      { key: 'password', label: 'Password', type: 'text', required: true, optionalOnEdit: true },
      {
        key: 'role',
        label: 'Role',
        type: 'select',
        required: true,
        options: [
          { value: 'ADMIN', label: 'Admin' },
          { value: 'MANAGER', label: 'Manager' },
        ],
      },
      {
        key: 'state',
        label: 'Status',
        type: 'select',
        required: true,
        options: [...ACTIVE_OPTIONS, { value: 'LOCKED', label: 'Locked' }],
      },
    ],
  },

  payments: {
    slug: 'payments',
    label: 'Payments',
    icon: Wallet,
    apiPath: '/payments',
    viewRoles: ['ADMIN'],
    writeRoles: ['ADMIN', 'ACCOUNTANT'],
    columns: [
      { key: 'customerName', label: 'Customer', type: 'text' },
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'amount', label: 'Amount', type: 'currency' },
      { key: 'method', label: 'Method', type: 'badge' },
      { key: 'chequeNumber', label: 'Cheque #', type: 'text' },
      { key: 'chequeDate', label: 'Cheque Date', type: 'date' },
      { key: 'bank', label: 'Bank', type: 'text' },
      { key: 'status', label: 'Status', type: 'badge' },
    ],
    filters: [
      { key: 'search', label: 'Search', type: 'text', param: 'search', placeholder: 'Customer or cheque #' },
    ],
    formFields: [
      { key: 'customer', label: 'Customer', type: 'select', required: true, optionsEndpoint: '/customers' },
      { key: 'amount', label: 'Amount (Rs.)', type: 'number', required: true },
      {
        key: 'method',
        label: 'Method',
        type: 'select',
        required: true,
        options: [
          { value: 'CASH', label: 'Cash' },
          { value: 'CHEQUE', label: 'Cheque' },
          { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
          { value: 'RELEASE', label: 'Release' },
        ],
      },
      { key: 'chequeNumber', label: 'Cheque #', type: 'text', required: true, showWhen: { method: 'CHEQUE' } },
      { key: 'chequeDate', label: 'Cheque Date', type: 'date', required: true, showWhen: { method: 'CHEQUE' } },
      {
        key: 'status',
        label: 'Cheque Status',
        type: 'select',
        showWhen: { method: 'CHEQUE' },
        options: [
          { value: 'PENDING', label: 'Pending' },
          { value: 'APPROVED', label: 'Approved' },
          { value: 'REJECTED', label: 'Rejected' },
        ],
      },
      { key: 'bank', label: 'Bank', type: 'text', required: true, showWhen: { method: 'BANK_TRANSFER' } },
    ],
  },
  cheques: {
    slug: 'cheques',
    label: 'Cheques',
    icon: Banknote,
    apiPath: '/cheques',
    viewRoles: ['ADMIN'],
    writeRoles: ['ADMIN', 'ACCOUNTANT'],
    summary: {
      endpoint: '/cheques/summary',
      cards: [
        { key: 'pendingAmount', countKey: 'pendingCount', label: 'Pending', tone: 'pending' },
        { key: 'approvedAmount', countKey: 'approvedCount', label: 'Approved', tone: 'approved' },
        { key: 'rejectedAmount', countKey: 'rejectedCount', label: 'Rejected', tone: 'rejected' },
      ],
    },
    columns: [
      { key: 'chequeNumber', label: 'Cheque #', type: 'text' },
      { key: 'customerName', label: 'Customer', type: 'text' },
      { key: 'amount', label: 'Amount', type: 'currency' },
      { key: 'chequeDate', label: 'Cheque Date', type: 'date' },
      { key: 'status', label: 'Status', type: 'badge' },
    ],
    filters: [
      { key: 'search', label: 'Search', type: 'text', param: 'search', placeholder: 'Cheque # or customer…' },
      { key: 'from', label: 'From Date', type: 'date', param: 'from' },
      { key: 'to', label: 'To Date', type: 'date', param: 'to' },
    ],
    noCreate: true,
    noDelete: true,
    formFields: [
      { key: 'chequeNumber', label: 'Cheque #', type: 'text', readOnly: true },
      { key: 'customerName', label: 'Customer', type: 'text', readOnly: true },
      { key: 'amount', label: 'Amount (Rs.)', type: 'number', readOnly: true },
      { key: 'chequeDate', label: 'Cheque Date', type: 'date', readOnly: true },
      {
        key: 'status',
        label: 'Status',
        type: 'select',
        required: true,
        options: [
          { value: 'PENDING', label: 'Pending' },
          { value: 'APPROVED', label: 'Approved' },
          { value: 'REJECTED', label: 'Rejected' },
        ],
      },
    ],
  },
};

export const entityList = Object.values(entityConfig);

export function getEntity(slug) {
  return entityConfig[slug];
}

/** Returns true if the given role list grants access (empty list = everyone). */
export function roleAllows(allowedRoles, userRoles) {
  if (!allowedRoles || allowedRoles.length === 0) return true;
  if (!userRoles || userRoles.length === 0) return false;
  return allowedRoles.some((r) => userRoles.includes(r));
}
