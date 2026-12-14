import { authApi } from "./endpoints/auth";
import { newsApi } from "./endpoints/news";
import { trainingsApi } from "./endpoints/trainings";
import { registrationsApi } from "./endpoints/registrations";
import { contactsApi } from "./endpoints/contacts";
import { usersApi } from "./endpoints/users";
import { staffApi } from "./endpoints/staff";
import { galleryApi } from "./endpoints/gallery";
import { uploadApi } from "./endpoints/upload";

// Semua pemanggilan lama `api.xxx()` tetap berjalan tanpa perubahan
export const api = {
  ...authApi,
  ...newsApi,
  ...trainingsApi,
  ...registrationsApi,
  ...contactsApi,
  ...usersApi,
  ...staffApi,
  ...galleryApi,
  ...uploadApi,
};
