# admin-dashboard

Next 16 + Mantine staff dashboard for the institute platform (Arabic, RTL).

- Workspace entry and protocol: `../CLAUDE.md`
- Rules (binding): `docs/rules/core.md`
- Feature and behavior docs: `../docs/INDEX.md`
- Shared UI components: `src/components/controllers/README.md`

## What staff can do

Staff can register students, link them to families, manage enrollment, review yearly records and share notes with families. Settings let each institute define student fields and maintain lists such as schools, buses and student statuses.

## Architecture and data flow

Each dashboard route groups its logic and UI under `app/(dashboard)/<page>/`. The server entry point `page.tsx` renders a thin `render-ui.tsx` wrapper that mounts the feature controller.

| Layer | Responsibility |
| --- | --- |
| `XController.tsx` | Creates a store per mounted instance and connects actions to the view. Two instances can keep independent selections and drafts. |
| `XQuerySync.tsx` | Runs query hooks and syncs server results into the store. |
| `state/` and `store/` | Define the state shape, create the store with `createControllerStore` and expose it through `use<X>Mirror`. |
| `ui/` | Reads values and updates fields through the mirror. Query hooks, mutations and synchronization effects stay outside the view. |
| `use*Actions.ts` | Implements mutations invoked by the controller. |
| `utils/` and `static-data/` | Keep pure transformations and Arabic labels separate from rendering. |

For example, opening a student record loads data through QuerySync. The form reads the draft through the mirror. Saving invokes a controller action. The dashboard sends the selected branch and year in `X-Branch-Id` and `X-Academic-Year-Id`. The API enforces business rules, and `getApiErrorMessage` translates failures into user-facing feedback.

## Compound components

Shared components expose named parts under one root. The root manages common behavior such as opening and closing. The feature chooses which parts to render and supplies the content and actions.

```tsx
<AppDrawer opened={opened} onClose={onClose}>
  <AppDrawer.Header>
    <AppDrawer.Title>بيانات الطالب</AppDrawer.Title>
    <AppDrawer.Close />
  </AppDrawer.Header>
  <AppDrawer.Content>
    <form id="student-form" onSubmit={onSubmit}>{fields}</form>
  </AppDrawer.Content>
  <AppDrawer.Footer>
    <AppDrawer.Submit form="student-form">حفظ</AppDrawer.Submit>
  </AppDrawer.Footer>
</AppDrawer>
```

The footer button submits the form by ID, so the drawer can keep a consistent layout while each feature owns its save logic. Use `AppModal` for compact confirmations and `DataModuleController` for lists and tables. See the [component catalog](src/components/controllers/README.md) for available parts.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000, needs the backend running
```

Checks: `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`.
