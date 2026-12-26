import Dialog from './Dialog'
import RestaurantFacts from './RestaurantFacts'

export default function MenuDialog({ name, details, unavailable, onClose }) {
  return (
    <Dialog title={name} onClose={onClose}>
      <RestaurantFacts details={details} unavailable={unavailable} />
      {details && (
        <>
          <h3 className="h6 mt-4">Menu</h3>
          {details.menu.length === 0 ? (
            <p className="text-muted mb-0">The owner hasn’t added a menu yet.</p>
          ) : (
            <ul className="list-group list-group-flush">
              {details.menu.map((item, index) => (
                <li key={index} className="list-group-item px-0 bg-transparent">
                  {item}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Dialog>
  )
}
