import { readModel, renderReport } from './readModel.mjs';
export function renderAuthorized(service, token, request) {
  // Read authorization happens before rendering; no fallback fixture and no cache.
  return renderReport(readModel(service.read(token, request)));
}
