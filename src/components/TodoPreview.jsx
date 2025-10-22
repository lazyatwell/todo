import { Check, GripVertical } from 'lucide-react'

export default function TodoPreview({ todo }) {
  return (
    <div
      className="todo-card todo-preview"
      data-completed={!!todo.completed}
      aria-hidden="true"
    >
      <span className="preview-check">
        {todo.completed && <Check size={14} />}
      </span>
      <span className="todo-name">{todo.name}</span>
      <GripVertical size={16} />
    </div>
  )
}
