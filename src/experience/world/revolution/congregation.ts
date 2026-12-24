import { loadFigure } from '../../people/models';

/** Fetches the congregation while the scene before is still on. */
export function awaitCoronation() {
    for (const model of ['napoleon-crowned', 'pope', 'josephine', 'c-court-lady', 'c-courtier', 'c-colonial-gent', 'c-bishop', 'c-guard-1793']) void loadFigure(model).catch(() => undefined);
}
