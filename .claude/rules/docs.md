---
paths:
  - "docs/**"
  - ".engineering/**"
---

# Documentation rules

- Research cites its source URL and access date. Anything not verified is labelled "unverified".
- ADRs use `.engineering/templates/adr.md`; numbering is sequential and never reused.
  An accepted ADR is superseded by a new one, not edited.
- Diagrams are Mermaid or C4-PlantUML in the same file, not images.
- Status words in docs must match the coverage registry. Do not write "implemented" for planned work.
- Write for the owner who must defend this design in a Staff Engineer interview: explain why, not only what.
