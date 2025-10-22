import { useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import TodoPreview from './TodoPreview'

export default function TodoFlight({ flight, onDone }) {
  const card = useRef(null)

  useLayoutEffect(() => {
    const { todo, origin } = flight
    const row = document.getElementById(`todo-${todo.id}`)
    const stack = row?.closest('[inert]')?.closest('.task-stack')
    const target = stack?.querySelector('.stack-toggle') ?? row
    const node = card.current
    const finish = () => onDone(todo.id)
    if (!target) {
      finish()
      return
    }

    // Land on the visible stack cover when the new task is tucked inside it.
    target.scrollIntoView({
      block: 'nearest',
      inline: 'nearest',
      behavior: 'instant',
    })
    const end = target.getBoundingClientRect()
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (motion.matches || !node.animate || !end.width || !end.height) {
      finish()
      return
    }

    node.style.width = `${end.width}px`
    node.style.height = `${end.height}px`
    const scaleX = origin.width / end.width
    const scaleY = origin.height / end.height
    const animation = node.animate(
      [
        {
          transform: `translate(${origin.left}px, ${origin.top}px) scale(${scaleX}, ${scaleY})`,
        },
        { transform: `translate(${end.left}px, ${end.top}px) scale(1)` },
      ],
      { duration: 540, easing: 'cubic-bezier(.22,.72,.17,1)', fill: 'both' },
    )
    animation.onfinish = () => {
      target.animate(
        [
          { boxShadow: '0 0 0 3px var(--tone-line)' },
          { boxShadow: '0 0 0 0 transparent' },
        ],
        { duration: 320 },
      )
      finish()
    }
    animation.oncancel = finish

    // If the user moves the board in flight, hand off to the live row immediately.
    function checkDestination() {
      const rect = target.getBoundingClientRect()
      if (
        Math.abs(rect.top - end.top) > 2 ||
        Math.abs(rect.left - end.left) > 2 ||
        rect.width !== end.width
      )
        finish()
    }
    window.addEventListener('scroll', checkDestination, true)
    window.addEventListener('resize', checkDestination)
    motion.addEventListener('change', finish)
    return () => {
      window.removeEventListener('scroll', checkDestination, true)
      window.removeEventListener('resize', checkDestination)
      motion.removeEventListener('change', finish)
      animation.onfinish = null
      animation.oncancel = null
      animation.cancel()
    }
  }, [flight, onDone])

  return createPortal(
    <div
      ref={card}
      className="todo-flight"
      data-tone={flight.todo.category}
      aria-hidden="true"
      inert
    >
      <TodoPreview todo={flight.todo} />
    </div>,
    document.body,
  )
}
