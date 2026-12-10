import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { cn } from '../../lib/utils';

/** Drag & drop sortable container (grid or vertical list). */
export function SortableBoard({ ids, onMove, layout = 'grid', children }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={({ active, over }) => over && active.id !== over.id && onMove(active.id, over.id)}
      accessibility={{
        screenReaderInstructions: {
          draggable: 'Para reordenar: presioná espacio, movete con las flechas y volvé a presionar espacio para soltar.',
        },
      }}
    >
      <SortableContext items={ids} strategy={layout === 'grid' ? rectSortingStrategy : verticalListSortingStrategy}>
        {children}
      </SortableContext>
    </DndContext>
  );
}

/** A sortable item. `children({ handleProps, isDragging })` renders the content. */
export function SortableItem({ id, as: Tag = 'li', className, children }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <Tag
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(className, isDragging && 'relative z-10 opacity-80 shadow-soft')}
    >
      {children({ handleProps: { ...attributes, ...listeners }, isDragging })}
    </Tag>
  );
}

export function DragHandle({ handleProps, label = 'Arrastrar para reordenar', className }) {
  return (
    <button
      type="button"
      {...handleProps}
      aria-label={label}
      className={cn(
        'flex h-8 w-8 cursor-grab touch-none items-center justify-center rounded-full bg-white/90 text-cuncuna-gray-dark shadow active:cursor-grabbing',
        className
      )}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true" fill="currentColor">
        {[6, 12, 18].map((y) => (
          <g key={y}>
            <circle cx="9" cy={y} r="1.6" />
            <circle cx="15" cy={y} r="1.6" />
          </g>
        ))}
      </svg>
    </button>
  );
}
