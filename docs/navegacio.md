# Navegació, arquitectura i optimització (EAC4)

Branca de treball: `ra4-navegacio` (creada a l'EAC1 i actualitzada amb `git merge ra3-serveis`).

## Mapa de rutes

Fitxer: `src/app/app.routes.ts` (rutes filles de la secció lazy a `src/app/features/gestio/gestio.routes.ts`).

| Path | Component o secció | Tipus de ruta | Observacions |
|---|---|---|---|
| `''` | → `/tasques` | Redirecció | `pathMatch: 'full'` |
| `/tasques` | `TasksPage` | Cerca / catàleg | Estat de la cerca a la URL: `?q=<text>&cat=<categoria>` |
| `/tasques/:id` | `TaskDetailPage` | Detall amb paràmetre | Pestanyes amb `?tab=detall\|planificacio\|estat` |
| `/login` | `LoginPage` | Accés | Llegeix `?returnUrl=` i hi torna després d'iniciar sessió |
| `/gestio` → `/gestio/nova` | `GESTIO_ROUTES` → `NovaTascaPage` | **Protegida** (`canActivate: [authGuard]`) **i lazy** (`loadChildren`) | Formulari de creació de tasques |
| `/estadistiques` | `StatsPage` | Lazy (`loadComponent`) | Resum per categoria i estat |
| `**` | → `/tasques` | Comodí | Qualsevol URL desconeguda torna al catàleg |

Totes les rutes tenen `title` (títol de la pestanya del navegador) i `data.breadcrumb` (etiqueta del fil d'Ariadna).

### Navegació principal

`src/app/core/layout/main-nav/main-nav.component.ts`: **Tasques**, **Estadístiques**, **Nova tasca 🔒** (`/gestio/nova`) i **Accés** (o l'usuari + botó **Sortir** quan hi ha sessió). Usa `routerLink`, `routerLinkActive="active"` i `ariaCurrentWhenActive="page"` perquè l'enllaç actiu es vegi i s'anunciï als lectors de pantalla.

### Fil d'Ariadna

`src/app/core/layout/breadcrumbs/breadcrumbs.component.ts`: a cada `NavigationEnd` recorre l'arbre `ActivatedRouteSnapshot` des de l'arrel, acumula els segments d'URL i afegeix una molla per cada nivell que té `data.breadcrumb`. A la ruta de detall, `TaskDetailPage` substitueix l'etiqueta genèrica «Detall» pel títol de la tasca a través de `BreadcrumbService` (un `signal` amb etiquetes per URL). Al costat es mostra la **URL actual** amb els queryParams com a indicador de navegació.

Exemple: `Inici › Tasques › Lliurar l'EAC3 d'Angular`.

## Paràmetres, queryParams i navegació programàtica

| Què | On |
|---|---|
| Lectura de `:id` amb `ActivatedRoute.paramMap` | `src/app/pages/task-detail-page/task-detail-page.component.ts` |
| Lectura de `?tab=` amb `ActivatedRoute.queryParamMap` | `src/app/pages/task-detail-page/task-detail-page.component.ts` |
| Lectura de `?q=&cat=` amb `ActivatedRoute.queryParamMap` | `src/app/pages/tasks-page/tasks-page.component.ts` |
| `Router.navigate` (formulari → URL, `replaceUrl: true`) | `TasksPage.onCriteriaChange()` |
| `Router.navigate` (clic a una targeta → `/tasques/:id?tab=detall`) | `TasksPage.openTask()` |
| `Router.navigate` (botó «Tornar al llistat» conservant l'última cerca) | `TaskDetailPage.backToList()` |
| `Router.navigateByUrl(returnUrl)` després del login | `src/app/pages/login-page/login-page.component.ts` |
| `Router.navigate` al detall de la tasca creada | `src/app/features/gestio/nova-tasca-page/nova-tasca-page.component.ts` |

Es fan servir els observables (`paramMap`, `queryParamMap`) i no el `snapshot` perquè Angular reutilitza el component quan només canvia el paràmetre (p. ex. en clicar una «tasca relacionada» des del detall) o la pestanya.

Per evitar el bucle *URL → formulari → URL*, `TaskFilters` rep els criteris de la URL per l'entrada `initialCriteria` i els carrega amb `setValue(..., { emitEvent: false })`.

## Autenticació simulada i guard

| Element | Fitxer |
|---|---|
| Servei | `src/app/core/auth/auth.service.ts` (`AuthService`) |
| Guard | `src/app/core/auth/auth.guard.ts` (`authGuard: CanActivateFn`) |
| Pàgina d'accés | `src/app/pages/login-page/` |

- Estat de l'usuari: `signal<AuthUser | null>` + `computed` `isAuthenticated`; es persisteix a `sessionStorage` (clau `gestor-tasques.sessio`) perquè un F5 no tanqui la sessió.
- **Credencials simulades: usuari `admin`, contrasenya `angular22`.**
- `returnUrl`: el guard retorna `router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } })`. `LoginPage` el llegeix de `ActivatedRoute.snapshot.queryParamMap`, el valida amb `safeReturnUrl()` (només rutes internes: comencen per `/`, no per `//`; si no, `/tasques`) i hi navega amb `navigateByUrl`.

## Lazy loading i preloading

- `gestio`: `loadChildren: () => import('./features/gestio/gestio.routes').then(m => m.GESTIO_ROUTES)` → chunk `gestio-routes` (inclou `TaskForm` i la pàgina de creació, que només necessiten els usuaris autenticats).
- `estadistiques`: `loadComponent` → chunk `stats-page-component`.
- `@defer` al detall → chunk `related-tasks-component`.
- `app.config.ts`: `provideRouter(routes, withPreloading(PreloadAllModules))`. Després de la càrrega inicial, el router descarrega en segon pla els chunks de les rutes lazy; la primera navegació a «Estadístiques» o «Nova tasca» ja no espera la xarxa. Com que la protecció és `canActivate` (i no `canMatch`), el chunk de `gestio` també es precarrega, però el guard continua impedint-ne l'activació sense sessió.

## Mapa de carpetes

```
src/app/
├── app.component.*          Shell: capçalera, navegació, fil d'Ariadna i <router-outlet>
├── app.config.ts            provideRouter + withPreloading(PreloadAllModules)
├── app.routes.ts            Mapa de rutes
├── core/                    Peces transversals (un sol ús per a tota l'app)
│   ├── auth/                AuthService, authGuard (+ proves)
│   └── layout/              MainNav, Breadcrumbs + BreadcrumbService
├── pages/                   Components de ruta (es connecten a serveis i al router)
│   ├── tasks-page/          /tasques (cerca + llista)
│   ├── task-detail-page/    /tasques/:id (pestanyes + @defer)
│   ├── login-page/          /login
│   └── stats-page/          /estadistiques (lazy)
├── features/
│   └── gestio/              Secció lazy i protegida: gestio.routes.ts + nova-tasca-page
├── components/              Components presentacionals (inputs/outputs, OnPush)
│   ├── task-list/           Llista virtualitzada amb CDK
│   ├── task-card/  task-badge/  task-detail/  related-tasks/
│   └── task-filters/  task-form/
├── services/                TaskService (HTTP + signals), SearchHistoryService
├── models/  adapters/  validators/  config/
```

### Decisions d'arquitectura

1. **Pàgines vs. components**: les pàgines (`pages/`, `features/*/…-page`) coneixen el router i els serveis; els components de `components/` només reben dades per `input()` i emeten esdeveniments per `output()`. Així es poden reutilitzar (p. ex. `TaskForm` dins de la secció lazy) i són compatibles amb `OnPush`.
2. **`core/`** agrupa el que és únic per a tota l'aplicació (autenticació i layout) i ho separa de les funcionalitats.
3. **`features/gestio`** és una secció completa amb el seu propi fitxer de rutes: es pot ampliar (editar, esborrar…) sense tocar `app.routes.ts` i tot el codi va en un chunk lazy.
4. **La URL és la font de veritat** de la cerca, la tasca seleccionada i la pestanya: es pot compartir un enllaç, recarregar la pàgina o fer servir Enrere/Endavant sense perdre l'estat.

## Rendiment

| Optimització | On | Justificació |
|---|---|---|
| `ChangeDetectionStrategy.OnPush` | `TaskList`, `TaskCard`, `TaskBadge`, `TaskDetail`, `RelatedTasks`, pàgines i layout | Les dades arriben en `signal`s i les entrades canvien per referència (el servei fa `set` d'un array nou, no muta). A Angular 22 ja és el valor per defecte; declarar-ho fa visible la decisió. |
| Virtual scroll (Angular CDK `ScrollingModule`) | `src/app/components/task-list/` | L'API té 120 tasques; només es pinten al DOM les files visibles (~9–12 `<li>`), amb `itemSize` fix de 104 px. |
| `@defer (on viewport)` | `task-detail-page.component.html` (tasques relacionades) | Contingut secundari sota la fitxa: el seu codi i la petició a l'API no es carreguen fins que la secció entra al viewport. Té `@placeholder`, `@loading` i `@error`. |
| Lazy loading + preloading | `app.routes.ts`, `app.config.ts` | Redueix el codi inicial i manté la navegació ràpida. |

### Build (`ng build`, configuració de producció)

| Fitxer | Mida | Transferència estimada |
|---|---|---|
| **Initial total** | **414,13 kB** | **107,50 kB** |
| `main-*.js` | 412,95 kB | 107,09 kB |
| `styles-*.css` | 1,18 kB | 413 B |
| Lazy `gestio-routes` | 8,85 kB | 2,87 kB |
| Lazy `stats-page-component` | 4,03 kB | 1,60 kB |
| Lazy `related-tasks-component` | 2,09 kB | 1,04 kB |

Sense avisos de pressupost (*budget* inicial: avís a 500 kB). L'inicial ha passat de 325,58 kB (EAC3, sense rutes) a 414,13 kB perquè ara s'inclouen el Router (abans no s'usava i quedava eliminat pel *tree-shaking*) i el mòdul de scroll del CDK.
