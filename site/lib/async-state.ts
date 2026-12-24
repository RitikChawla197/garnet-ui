export type AsyncStatus = "idle" | "pending" | "success" | "error"

export interface AsyncState<T> {
  status: AsyncStatus
  data: T | undefined
  error: unknown
  /** The run this state reflects. Resolutions from earlier runs are dropped. */
  seq: number
}

export type AsyncEvent<T> =
  | { type: "start"; seq: number }
  | { type: "resolve"; seq: number; data: T }
  | { type: "reject"; seq: number; error: unknown }
  | { type: "cancel" }
  | { type: "reset" }

export interface AsyncOptions {
  /**
   * Keep the previous data visible while a new run is pending. Default
   * true: clearing it makes a list flash empty on every refetch, which
   * reads as a bug even though it is only a loading state.
   */
  keepPreviousData?: boolean
}

export function initialAsyncState<T>(data?: T): AsyncState<T> {
  return { status: data === undefined ? "idle" : "success", data, error: undefined, seq: 0 }
}

/**
 * Pure. The whole contract, so the race can be tested without timers,
 * a network, or a component.
 *
 * The bug this exists for: fire request A, then B. A is slower and
 * resolves last, so its result overwrites B's and the screen shows the
 * answer to a question the user already moved on from. Every run carries
 * a sequence number and anything older than the latest is discarded.
 */
export function asyncReducer<T>(
  state: AsyncState<T>,
  event: AsyncEvent<T>,
  options: AsyncOptions = {},
): AsyncState<T> {
  const { keepPreviousData = true } = options

  switch (event.type) {
    case "start":
      /* A start from an older sequence cannot revive a newer run. */
      if (event.seq < state.seq) return state
      return {
        status: "pending",
        data: keepPreviousData ? state.data : undefined,
        error: undefined,
        seq: event.seq,
      }

    case "resolve":
      if (event.seq !== state.seq) return state
      return { status: "success", data: event.data, error: undefined, seq: state.seq }

    case "reject":
      if (event.seq !== state.seq) return state
      /* Data is kept on failure. A refresh that fails should leave what
         was on screen, not blank the page and show only an error. */
      return { status: "error", data: state.data, error: event.error, seq: state.seq }

    case "cancel":
      /* Back to a settled status without inventing a result. A cancelled
         run that leaves status "pending" is a spinner that never stops. */
      return {
        ...state,
        status: state.data === undefined ? "idle" : "success",
      }

    case "reset":
      return initialAsyncState<T>()

    default:
      return state
  }
}
