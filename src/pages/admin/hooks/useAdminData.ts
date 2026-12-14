import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { api } from "../../../services/api";
import { SHOW_ADMIN_CONTACTS } from "../../../constants/features";
import {
  INews,
  ITraining,
  IRegistration,
  IContact,
  IUser,
  IStaff,
  IGalleryItem,
} from "../../../types";

export const useAdminData = (role?: string) => {
  const [news, setNews] = useState<INews[]>([]);
  const [trainings, setTrainings] = useState<ITraining[]>([]);
  const [registrations, setRegistrations] = useState<IRegistration[]>([]);
  const [contacts, setContacts] = useState<IContact[]>([]);
  const [users, setUsers] = useState<IUser[]>([]);
  const [staff, setStaff] = useState<IStaff[]>([]);
  const [gallery, setGallery] = useState<IGalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const [n, t, r, c, u, s, g] = await Promise.all([
        api.getNews().catch(() => []),
        api.getTrainings().catch(() => []),
        api.getRegistrations().catch(() => []),
        (SHOW_ADMIN_CONTACTS && role !== "petugas"
          ? api.getContacts()
          : Promise.resolve([])
        ).catch(() => []),
        (role === "admin" ? api.getUsers() : Promise.resolve([])).catch(
          () => [],
        ),
        api.getStaff().catch(() => []),
        api.getGallery().catch(() => []),
      ]);
      setNews(n);
      setTrainings(t);
      setRegistrations(r);
      setContacts(c);
      setUsers(u);
      setStaff(s);
      setGallery(g);
    } catch (err) {
      console.error(err);
      toast.error("Gagal mengambil data terkini dari server.");
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    reload();
  }, [reload]);

  return {
    news,
    trainings,
    registrations,
    contacts,
    users,
    staff,
    gallery,
    loading,
    reload,
  };
};
