import {getAuth} from './auth';

export function getSession(headers: Headers) {
  return getAuth().api.getSession({headers});
}
