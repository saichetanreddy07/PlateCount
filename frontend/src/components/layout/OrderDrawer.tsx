import { useState, type FormEvent } from 'react'
import { Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react'
import { formatCurrency } from '../../utils/formatCurrency'

export type OrderItem = {
  id: number
  name: string
  quantity: number
  unitPrice: number
}

export type ActiveOrder = {
  number: string
  status: 'active' | 'prepared'
  items: OrderItem[]
}

interface OrderDrawerProps {
  isOpen: boolean
  temporaryOrderNumber: string
  order: ActiveOrder | null
  onClose: () => void
  onCreateOrder: () => void
  onAddItem: (name: string, unitPrice: number) => void
  onChangeQuantity: (itemId: number, change: number) => void
  onRemoveItem: (itemId: number) => void
  onClearOrder: () => void
  onPrepareOrder: () => void
}

const OrderDrawer = ({
  isOpen,
  temporaryOrderNumber,
  order,
  onClose,
  onCreateOrder,
  onAddItem,
  onChangeQuantity,
  onRemoveItem,
  onClearOrder,
  onPrepareOrder,
}: OrderDrawerProps) => {
  const [itemName, setItemName] = useState('')
  const [unitPrice, setUnitPrice] = useState('')
  const [isAddingItem, setIsAddingItem] = useState(false)
  const [formError, setFormError] = useState('')

  const handleAddItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const name = itemName.trim()
    const price = Number(unitPrice)

    if (!name || !Number.isFinite(price) || price < 0) {
      setFormError('Enter a menu item name and a valid non-negative price.')
      return
    }

    onAddItem(name, price)
    setItemName('')
    setUnitPrice('')
    setFormError('')
    setIsAddingItem(false)
  }

  const totalQuantity =
    order?.items.reduce((total, item) => total + item.quantity, 0) ?? 0
  const estimatedTotal =
    order?.items.reduce(
      (total, item) => total + item.quantity * item.unitPrice,
      0,
    ) ?? 0
  const isPrepared = order?.status === 'prepared'

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close order drawer"
          className="fixed inset-0 z-30 bg-slate-950/30 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        id="active-order-drawer"
        aria-label="Active order drawer"
        aria-hidden={!isOpen}
        className={[
          'fixed inset-y-0 left-0 z-40 flex h-full w-[min(22rem,100vw)] flex-col border-r border-slate-200 bg-white shadow-xl transition-transform duration-300 ease-in-out',
          'lg:relative lg:inset-auto lg:z-20 lg:w-0 lg:shrink-0 lg:overflow-hidden lg:border-r-0 lg:shadow-none lg:transition-[width]',
          isOpen
            ? 'translate-x-0 lg:w-[22rem] lg:border-r'
            : '-translate-x-full pointer-events-none lg:translate-x-0',
        ].join(' ')}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Order Drawer</h2>
            <p className="text-xs text-slate-500">Temporary Order Number</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order drawer"
            tabIndex={isOpen ? 0 : -1}
            className="rounded-md p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div
          className="flex min-h-0 flex-1 flex-col"
          inert={!isOpen}
        >
          <div className="border-b border-slate-100 px-5 py-4">
            <p className="font-mono text-sm font-medium text-slate-700">
              {order?.number ?? temporaryOrderNumber}
            </p>
            {isPrepared && (
              <span className="mt-2 inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                Prepared
              </span>
            )}
          </div>

          {!order ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                <ShoppingCart className="size-5" aria-hidden="true" />
              </span>
              <h3 className="text-base font-semibold text-slate-900">
                No active order
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Start an order to add menu items.
              </p>
              <button
                type="button"
                onClick={onCreateOrder}
                className="mt-5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
              >
                + New Order
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-3 px-5 py-4">
                <h3 className="text-sm font-semibold text-slate-900">Order items</h3>
                <button
                  type="button"
                  onClick={() => {
                    setFormError('')
                    setIsAddingItem((current) => !current)
                  }}
                  disabled={isPrepared}
                  className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  + Add Menu Item
                </button>
              </div>

              {isAddingItem && !isPrepared && (
                <form
                  onSubmit={handleAddItem}
                  className="mx-5 mb-4 space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3"
                >
                  <div>
                    <label
                      htmlFor="order-item-name"
                      className="mb-1 block text-xs font-medium text-slate-700"
                    >
                      Menu Item
                    </label>
                    <input
                      id="order-item-name"
                      autoFocus
                      required
                      maxLength={100}
                      value={itemName}
                      onChange={(event) => {
                        setItemName(event.currentTarget.value)
                        setFormError('')
                      }}
                      placeholder="e.g. Veggie Burger"
                      className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="order-item-price"
                      className="mb-1 block text-xs font-medium text-slate-700"
                    >
                      Unit Price (INR)
                    </label>
                    <input
                      id="order-item-price"
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={unitPrice}
                      onChange={(event) => {
                        setUnitPrice(event.currentTarget.value)
                        setFormError('')
                      }}
                      placeholder="0.00"
                      className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    />
                  </div>
                  {formError && (
                    <p role="alert" className="text-xs text-red-700">
                      {formError}
                    </p>
                  )}
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setFormError('')
                        setIsAddingItem(false)
                      }}
                      className="rounded-md px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                    >
                      Add Item
                    </button>
                  </div>
                </form>
              )}

              <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-4">
                {order.items.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-500">
                    No menu items in this order yet.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {order.items.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-lg border border-slate-200 p-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h4 className="truncate text-sm font-medium text-slate-900">
                              {item.name}
                            </h4>
                            <p className="mt-1 text-xs text-slate-500">
                              Unit Price: {formatCurrency(item.unitPrice)}
                            </p>
                          </div>
                          <span className="shrink-0 text-sm font-semibold text-slate-900">
                            {formatCurrency(item.quantity * item.unitPrice)}
                          </span>
                        </div>
                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onChangeQuantity(item.id, -1)}
                              disabled={isPrepared}
                              aria-label={`Decrease ${item.name} quantity`}
                              className="inline-flex size-7 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                            >
                              <Minus className="size-3.5" aria-hidden="true" />
                            </button>
                            <span className="min-w-5 text-center text-sm font-medium text-slate-700">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onChangeQuantity(item.id, 1)}
                              disabled={isPrepared}
                              aria-label={`Increase ${item.name} quantity`}
                              className="inline-flex size-7 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                            >
                              <Plus className="size-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            disabled={isPrepared}
                            aria-label={`Remove ${item.name}`}
                            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                            Remove
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="shrink-0 border-t border-slate-200 bg-slate-50 px-5 py-4">
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <dt>Total Items</dt>
                    <dd>{order.items.length}</dd>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <dt>Total Quantity</dt>
                    <dd>{totalQuantity}</dd>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 font-semibold text-slate-900">
                    <dt>Estimated Total Price</dt>
                    <dd>{formatCurrency(estimatedTotal)}</dd>
                  </div>
                </dl>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={onClearOrder}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
                  >
                    Clear Order
                  </button>
                  <button
                    type="button"
                    onClick={onPrepareOrder}
                    disabled={isPrepared || order.items.length === 0}
                    className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isPrepared ? 'Prepared' : 'Prepare Order'}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  )
}

export default OrderDrawer
