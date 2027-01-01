import places from '../../../data/suhoor-places.json';

/** The places without a page, for the tool's city field. Fetched when the field is opened, not with the page. */
export const GET = () => new Response(JSON.stringify(places), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
