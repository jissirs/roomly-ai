// One detected object can be visible in several camera angles of the same
// room. It is stored once (so the budget counts it once) with its position in
// every angle: `appearances = { [roomId]: { x, y, box_x_min, ... } }`.
// Older projects stored a single `roomId` + position on the object itself.

const GEOMETRY_KEYS = ['x', 'y', 'box_x_min', 'box_x_max', 'box_y_min', 'box_y_max', 'outline', 'outlines', 'anchor', 'coarse_box']

function pickGeometry(item) {
  return Object.fromEntries(GEOMETRY_KEYS.filter((key) => item[key] !== undefined).map((key) => [key, item[key]]))
}

function withoutGeometry(item) {
  return Object.fromEntries(Object.entries(item).filter(([key]) => !GEOMETRY_KEYS.includes(key)))
}

/** `{ [roomId]: geometry }` for every angle the object is visible in. */
export function appearancesOf(item, fallbackRoomId) {
  if (item?.appearances && Object.keys(item.appearances).length) return item.appearances
  const roomId = item?.roomId ?? fallbackRoomId
  return roomId ? { [roomId]: pickGeometry(item) } : {}
}

/** Ids of the angles the object is visible in, in the given room order. */
export function roomsOf(item, roomIds, fallbackRoomId) {
  const appearances = appearancesOf(item, fallbackRoomId)
  return roomIds.filter((roomId) => appearances[roomId])
}

/** The object placed in one angle (its outline / box there), or null if it is not visible there. */
export function inRoom(item, roomId, fallbackRoomId) {
  const geometry = appearancesOf(item, fallbackRoomId)[roomId]
  return geometry ? { ...withoutGeometry(item), ...geometry } : null
}

/**
 * Turns a multi-angle detection reply (`appearances: [{ image: angleIndex, ...geometry }]`)
 * into stored objects. A reply without appearances (single-angle backend) is
 * placed in the first angle.
 */
export function fromDetection(item, roomIds) {
  const list = Array.isArray(item.appearances) ? item.appearances : []
  const appearances = {}
  for (const { image, ...geometry } of list) {
    const roomId = roomIds[image]
    if (roomId && !appearances[roomId]) appearances[roomId] = pickGeometry(geometry)
  }
  if (!Object.keys(appearances).length && roomIds[0]) appearances[roomIds[0]] = pickGeometry(item)
  const firstRoom = Object.keys(appearances)[0]
  return { ...withoutGeometry(item), ...appearances[firstRoom], roomId: firstRoom, appearances }
}

/**
 * The catalog product the AI picture currently shows for this object, or null
 * when the picture shows something else (the piece was removed, or redrawn
 * from a Replace brief rather than from a real product).
 * The latest edit of this object in the picture history decides; undo moves
 * entries out of `history`, so this follows undo / redo too.
 */
export function pictureProductOf(item, designs) {
  if (!item) return null
  for (const room of designs ?? []) {
    const last = [...(room.history ?? [])].reverse().find((entry) => entry.objectId === item.id)
    if (!last) continue
    if (last.appliedProductId) return last.appliedProductId
    return null
  }
  if (item.shownProductId) return item.shownProductId
  if (item.removedFromImage || item.pictureReplaced) return null
  return item.realProduct?.productId ?? null
}
