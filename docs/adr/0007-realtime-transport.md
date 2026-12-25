# ADR-0007: Server-Sent Events for live updates, Valkey pub/sub for fan-out

- **Status:** accepted
- **Date:** 2026-12-18 (proposed) · 2026-12-25 (accepted by the owner)
- **Deciders:** project owner (approver); architect, backend-engineer consulted
- **Related:** P1-005, PRD §7 (3 s freshness)

## Context

Spectators need confirmed results within 3 s. Traffic is almost entirely server → client. Score entry is a normal
authenticated HTTP request.

## Problem

How are live updates delivered to browsers?

## Constraints

Must work through proxies and on mobile networks; cheap to host; must degrade gracefully.

## Alternatives considered

| Option | Strengths | Weaknesses | Cost (local / MVP / scale) | Reversibility |
|---|---|---|---|---|
| A. Server-Sent Events | Plain HTTP, automatic reconnect with `Last-Event-ID`, works with HTTP/2 multiplexing, simple | One-way only; HTTP/1.1 connection limits per domain | Lowest | Easy |
| B. WebSockets | Bidirectional, low overhead | Extra protocol at proxies and load balancers; reconnect and resume logic is ours | Low | Easy |
| C. Polling | Trivial | Wasteful and slower; spikes at the final | Low/medium | Easy |
| D. Managed pub/sub (Pusher, Ably, API Gateway WebSockets) | No ops | Paid beyond free tiers; vendor lock-in | Paid | Medium |

## Decision

Option A. Each public competition has an SSE stream of versioned events. With more than one API instance, instances
subscribe to Valkey pub/sub channels per competition. Clients resume with `Last-Event-ID`; if the stream fails they fall
back to polling every 10 s. WebSockets vs SSE is benchmarked in a lab (`NET-REALTIME-WS-SSE`).

## Rationale

Matches the one-way traffic shape with the least infrastructure and the best behaviour through proxies.

## Consequences

Bidirectional features (chat, live commentary input) will need WebSockets later: a new ADR when that arrives.

## Security implications

Public streams carry only public data; private streams require the session cookie and per-competition authorization at
connect time and on each event's audience.

## Cost implications

None locally; one long-lived connection per spectator when hosted (size the host accordingly).

## Reversibility

Easy: transport sits behind a small client hook and a server publisher interface.

## Verification criteria

Local load test: 1,000 SSE clients receive a confirmed result within 3 s p95; reconnect after a server restart resumes
without missing events.
