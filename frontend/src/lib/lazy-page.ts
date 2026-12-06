import { lazy, type ComponentType } from "react";

type AnyComponent = ComponentType<any>;

/**
 * A page that downloads on its own, like React.lazy, with two differences:
 * - `preload()` downloads it ahead of time (when the phone is idle, or when a link to it is touched);
 * - once it has downloaded it shows at once, with no loading placeholder flashing for a frame. React.lazy only waits
 *   for a promise, and even a finished promise takes a tick, so it hands React an already-settled thenable instead.
 */
export function lazyPage<Module, Name extends keyof Module>(
  load: () => Promise<Module>,
  name: Name,
) {
  let loaded: Module | undefined;
  let loading: Promise<Module> | undefined;
  const preload = () =>
    (loading ??= load().then(
      (module) => (loaded = module),
      (error: unknown) => {
        // A failed download (offline, or a new release) can be tried again on the next visit.
        loading = undefined;
        throw error;
      },
    ));
  const component = (module: Module) => ({
    default: module[name] as AnyComponent,
  });
  const Page = lazy(() =>
    loaded
      ? ({
          then: (resolve: (value: { default: AnyComponent }) => void) =>
            resolve(component(loaded!)),
        } as unknown as Promise<{ default: AnyComponent }>)
      : preload().then(component),
  );
  return Object.assign(Page, { preload });
}
