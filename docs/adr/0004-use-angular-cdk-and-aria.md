# ADR-0004: Use @angular/cdk and @angular/aria for behaviour

- Status: Accepted (2026-12-01)

All visuals are ours. Behaviour primitives come from the Angular team: `@angular/aria` (headless accessible Listbox, Combobox, Menu, Tabs, Accordion, Tree, Grid, Toolbar) and `@angular/cdk` (Overlay, FocusTrap, LiveAnnouncer, FocusMonitor, Drag&Drop, Scrolling). They are peer dependencies of `@gic-forge-kit/ngx`; consumers never import them directly – our components wrap them.
