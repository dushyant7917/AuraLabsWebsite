// Sends the purchase events the backend recorded to the website's Meta Pixel.
import { trackPaymentEvent, waitForMetaPixel } from "../metaPixel";
import { sleep } from "../sleep";
import { getUserStatus, markMetaEventTriggered, type PendingMetaEvent } from "./api";
import { getSource } from "./session";

// Events already given to the Pixel, and events being handled right now.
const tracked = new Set<string>();
const busy = new Set<string>();

async function markWithRetry(eventId: string): Promise<void> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await markMetaEventTriggered(eventId);
    } catch (error) {
      if (attempt === 3) throw error;
      await sleep(2000);
    }
  }
}

// Best effort, never throws. An event is only marked sent once the Pixel could take it.
export async function flushMetaEvents(userId: string, first: PendingMetaEvent | null): Promise<void> {
  try {
    if (!first || !(await waitForMetaPixel())) return;
    let event: PendingMetaEvent | null = first;
    while (event) {
      const { id, name, metadata }: PendingMetaEvent = event;
      if ((name !== "StartTrial" && name !== "Purchase") || busy.has(id)) return;
      busy.add(id);
      try {
        if (!tracked.has(id)) {
          trackPaymentEvent(name, { value: metadata.value, currency: metadata.currency, content_name: getSource() }, id);
          tracked.add(id);
        }
        await markWithRetry(id);
      } finally {
        busy.delete(id);
      }
      event = (await getUserStatus(userId)).pending_meta_event;
      if (event?.id === id) return;
    }
  } catch {
    // The event stays pending and is marked on a later status check; Meta drops repeats by its id.
  }
}

// The backend records the event shortly after confirming a payment, so look a few times.
export async function flushMetaEventsAfterPayment(userId: string): Promise<void> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const pending = await getUserStatus(userId).then(
      (status) => status.pending_meta_event,
      () => null,
    );
    if (pending) return flushMetaEvents(userId, pending);
    await sleep(2000);
  }
}
