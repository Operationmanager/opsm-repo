export default function Modal({title, onClose, children}){
  return<div className="modal-bg" onClick={onClose}>
    <div className="modal" onClick={e=>e.stopPropagation()}>
      <div className="topbar">
        <div className="title">{title}</div>
        <button className="btn-ghost btn" onClick={onClose}>×</button>
        </div>
      {children}
    </div>
  </div>;
}
