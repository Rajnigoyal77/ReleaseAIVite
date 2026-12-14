export default function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="state empty">
      {Icon && <span className="state-icon"><Icon size={26} /></span>}
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}
