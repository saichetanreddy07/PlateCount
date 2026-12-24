import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from '../components/layout/Sidebar'
import { Navbar } from '../components/layout/Navbar'
import OrderDrawer, {
  type ActiveOrder,
} from '../components/layout/OrderDrawer'

export const MainLayout = () => {
  /**
   * Mobile drawer state only.
   * The desktop collapsed/expanded state lives inside <Sidebar> itself,
   * persisted to localStorage, and toggled by clicking the logo.
   */
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isOrderDrawerOpen, setIsOrderDrawerOpen] = useState(false)
  const [temporaryOrderNumber, setTemporaryOrderNumber] = useState(
    () => `TEMP-${Date.now()}`,
  )
  const [order, setOrder] = useState<ActiveOrder | null>(null)

  const createOrder = () => {
    setOrder({
      number: temporaryOrderNumber,
      status: 'active',
      items: [],
    })
  }

  const clearOrder = () => {
    setOrder(null)
    setTemporaryOrderNumber(`TEMP-${Date.now()}`)
  }

  const addOrderItem = (name: string, unitPrice: number) => {
    setOrder((currentOrder) =>
      currentOrder
        ? {
            ...currentOrder,
            items: [
              ...currentOrder.items,
              {
                id:
                  currentOrder.items.reduce(
                    (highestId, item) => Math.max(highestId, item.id),
                    0,
                  ) + 1,
                name,
                unitPrice,
                quantity: 1,
              },
            ],
          }
        : currentOrder,
    )
  }

  const changeItemQuantity = (itemId: number, change: number) => {
    setOrder((currentOrder) =>
      currentOrder
        ? {
            ...currentOrder,
            items: currentOrder.items.map((item) =>
              item.id === itemId
                ? { ...item, quantity: Math.max(1, item.quantity + change) }
                : item,
            ),
          }
        : currentOrder,
    )
  }

  const removeOrderItem = (itemId: number) => {
    setOrder((currentOrder) =>
      currentOrder
        ? {
            ...currentOrder,
            items: currentOrder.items.filter((item) => item.id !== itemId),
          }
        : currentOrder,
    )
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50">
      {/* Sidebar manages its own collapse state internally */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onOrderClick={() => {
          setIsOrderDrawerOpen((isOpen) => !isOpen)
          setSidebarOpen(false)
        }}
        orderItemCount={order?.items.length ?? 0}
        isOrderDrawerOpen={isOrderDrawerOpen}
      />
      <OrderDrawer
        isOpen={isOrderDrawerOpen}
        temporaryOrderNumber={temporaryOrderNumber}
        order={order}
        onClose={() => setIsOrderDrawerOpen(false)}
        onCreateOrder={createOrder}
        onAddItem={addOrderItem}
        onChangeQuantity={changeItemQuantity}
        onRemoveItem={removeOrderItem}
        onClearOrder={clearOrder}
        onPrepareOrder={() =>
          setOrder((currentOrder) =>
            currentOrder ? { ...currentOrder, status: 'prepared' } : currentOrder,
          )
        }
      />

      {/* Main content — flex-1 automatically absorbs freed sidebar space */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        <Navbar onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 md:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

export default MainLayout
