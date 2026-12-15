export interface Broadcast {
    id: number;
    calendar_event_id: number;
    channel: string;
    /** ISO datetime with offset. */
    starts_at: string;
    ends_at: string | null;
    url: string | null;
    note: string | null;
}

export interface BroadcastEvent {
    id: number;
    slug: string;
    name: string;
    location: string;
}

export interface BroadcastWithEvent extends Broadcast {
    event: BroadcastEvent;
}

export interface BroadcastsData {
    data: readonly BroadcastWithEvent[];
}

/** Date-only bounds (YYYY-MM-DD, Polish calendar date), inclusive. */
export interface BroadcastsParams {
    from?: string;
    to?: string;
}

/** Body of the broadcast write endpoints. */
export interface BroadcastInput {
    channel: string;
    /** ISO datetime with offset. */
    starts_at: string;
    ends_at: string | null;
    url: string | null;
    note: string | null;
}
