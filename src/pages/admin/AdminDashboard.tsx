import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import {
  IBatch,
  IGalleryItem,
  INews,
  IRegistration,
  IStaff,
  ITraining,
  IUser,
} from "../../types";

// layout & common
import { AdminSidebar, AdminTab } from "./components/layout/AdminSidebar";
import { AdminHeader } from "./components/layout/AdminHeader";
import { ConfirmDialog } from "./components/common/ConfirmDialog";
import { LoadingState } from "./components/common/LoadingState";

// tabs
import { DashboardTab } from "./components/tabs/DashboardTab";
import { NewsTab } from "./components/tabs/NewsTab";
import { TrainingsTab } from "./components/tabs/TrainingsTab";
import { RegistrationsTab } from "./components/tabs/RegistrationsTab";
import { ContactsTab } from "./components/tabs/ContactsTab";
import { UsersTab } from "./components/tabs/UsersTab";
import { StaffTab } from "./components/tabs/StaffTab";
import { GalleryTab } from "./components/tabs/GalleryTab";

// modals
import { NewsModal } from "./components/modals/NewsModal";
import { TrainingModal } from "./components/modals/TrainingModal";
import { BatchModal } from "./components/modals/BatchModal";
import { UserModal } from "./components/modals/UserModal";
import { StaffModal } from "./components/modals/StaffModal";
import { GalleryModal } from "./components/modals/GalleryModal";
import { RegistrationDetailModal } from "./components/modals/RegistrationDetailModal";
import {
  StatusNoteDialog,
  NoteStatus,
} from "./components/modals/StatusNoteDialog";
import type { RegistrationStatus } from "../../types";

// hooks
import { useAdminData } from "./hooks/useAdminData";
import { useConfirmDialog } from "./hooks/useConfirmDialog";
import { useAdminActions } from "./hooks/useAdminActions";

export const AdminDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin";

  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");

  // ---------- Data ----------
  const {
    news,
    trainings,
    registrations,
    contacts,
    users,
    staff,
    gallery,
    loading,
    reload,
  } = useAdminData(user?.role);

  // ---------- State modal (hanya "terbuka?" dan "item mana?") ----------
  const [newsModalOpen, setNewsModalOpen] = useState(false);
  const [editingNews, setEditingNews] = useState<INews | null>(null);

  const [trainingModalOpen, setTrainingModalOpen] = useState(false);
  const [editingTraining, setEditingTraining] = useState<ITraining | null>(
    null,
  );

  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchTarget, setBatchTarget] = useState<{
    training: ITraining;
    batch: IBatch | null;
  } | null>(null);

  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<IUser | null>(null);

  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<IStaff | null>(null);

  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const [editingGallery, setEditingGallery] = useState<IGalleryItem | null>(
    null,
  );

  const [selectedReg, setSelectedReg] = useState<IRegistration | null>(null);

  // ---------- Konfirmasi & aksi ----------
  const { dialog, requestConfirm, close: closeConfirm } = useConfirmDialog();

  const actions = useAdminActions({
    reload,
    requestConfirm,
    currentUserId: user?.id,
    onRegistrationStatusChanged: (id, status, note) =>
      setSelectedReg((prev) =>
        prev && prev._id === id
          ? {
              ...prev,
              status,
              // Selaras dengan server: catatan hanya ada untuk ditolak / menunggu perbaikan
              statusNote: note ?? "",
              statusNoteBy: note ? user?.username : "",
              statusNoteAt: note ? new Date().toISOString() : "",
            }
          : prev,
      ),
    onRegistrationDeleted: () => setSelectedReg(null),
  });

  // Tolak & Menunggu Perbaikan membuka dialog catatan dulu; Setujui & Pending langsung diproses
  const [noteTarget, setNoteTarget] = useState<{
    id: string;
    status: NoteStatus;
  } | null>(null);

  const handleStatusRequest = (id: string, status: RegistrationStatus) => {
    if (status === "rejected" || status === "revision") {
      setNoteTarget({ id, status });
    } else {
      actions.updateRegistrationStatus(id, status);
    }
  };

  const noteDialogTarget = (() => {
    if (!noteTarget) return null;
    const registration =
      registrations.find((r) => r._id === noteTarget.id) ??
      (selectedReg?._id === noteTarget.id ? selectedReg : null);
    return registration ? { registration, status: noteTarget.status } : null;
  })();

  const handleLogout = () => {
    logout();
    toast.success("Keluar sesi berhasil.");
    navigate("/");
  };

  return (
    <div
      id="admin-dashboard-layout"
      className="min-h-screen bg-slate-50/55 flex flex-col md:flex-row"
    >
      <AdminSidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onLogout={handleLogout}
        username={user?.username}
        role={user?.role}
      />

      <main className="flex-grow p-4 sm:p-8 space-y-6">
        <AdminHeader
          activeTab={activeTab}
          isAdmin={isAdmin}
          onRefresh={reload}
        />

        {loading ? (
          <LoadingState />
        ) : (
          <div className="animate-fadeIn">
            {activeTab === "dashboard" && (
              <DashboardTab
                registrations={registrations}
                trainings={trainings}
                news={news}
                contacts={contacts}
                staff={staff}
                gallery={gallery}
              />
            )}

            {activeTab === "news" && isAdmin && (
              <NewsTab
                items={news}
                onCreate={() => {
                  setEditingNews(null);
                  setNewsModalOpen(true);
                }}
                onEdit={(item) => {
                  setEditingNews(item);
                  setNewsModalOpen(true);
                }}
                onDelete={actions.deleteNews}
              />
            )}

            {activeTab === "trainings" && (
              <TrainingsTab
                trainings={trainings}
                onEditTraining={(tr) => {
                  setEditingTraining(tr);
                  setTrainingModalOpen(true);
                }}
                onAddBatch={(tr) => {
                  setBatchTarget({ training: tr, batch: null });
                  setBatchModalOpen(true);
                }}
                onEditBatch={(tr, b) => {
                  setBatchTarget({ training: tr, batch: b });
                  setBatchModalOpen(true);
                }}
                onDeleteBatch={actions.deleteBatch}
              />
            )}

            {activeTab === "registrations" && (
              <RegistrationsTab
                registrations={registrations}
                trainings={trainings}
                onViewDetail={setSelectedReg}
                onStatusUpdate={handleStatusRequest}
                onDelete={actions.deleteRegistration}
              />
            )}

            {activeTab === "contacts" && isAdmin && (
              <ContactsTab
                items={contacts}
                onStatusChange={actions.updateContactStatus}
                onDelete={actions.deleteContact}
              />
            )}

            {activeTab === "users" && (
              <UsersTab
                // Admin: semua akun. Petugas: hanya akunnya sendiri (untuk ganti kata sandi).
                items={isAdmin ? users : user ? [user] : []}
                currentUsername={user?.username}
                canManage={isAdmin}
                onCreate={() => {
                  setEditingUser(null);
                  setUserModalOpen(true);
                }}
                onEdit={(item) => {
                  setEditingUser(item);
                  setUserModalOpen(true);
                }}
                onDelete={actions.deleteUser}
              />
            )}

            {activeTab === "staff" && (
              <StaffTab
                items={staff}
                onCreate={() => {
                  setEditingStaff(null);
                  setStaffModalOpen(true);
                }}
                onEdit={(item) => {
                  setEditingStaff(item);
                  setStaffModalOpen(true);
                }}
                onDelete={actions.deleteStaff}
              />
            )}

            {activeTab === "gallery" && (
              <GalleryTab
                items={gallery}
                onCreate={() => {
                  setEditingGallery(null);
                  setGalleryModalOpen(true);
                }}
                onEdit={(item) => {
                  setEditingGallery(item);
                  setGalleryModalOpen(true);
                }}
                onDelete={actions.deleteGallery}
              />
            )}
          </div>
        )}
      </main>

      {/* ---------- Modal ---------- */}
      <NewsModal
        isOpen={newsModalOpen}
        item={editingNews}
        onClose={() => setNewsModalOpen(false)}
        onSaved={reload}
      />

      <TrainingModal
        isOpen={trainingModalOpen}
        item={editingTraining}
        onClose={() => setTrainingModalOpen(false)}
        onSaved={reload}
      />

      <BatchModal
        isOpen={batchModalOpen}
        training={batchTarget?.training ?? null}
        batch={batchTarget?.batch ?? null}
        onClose={() => setBatchModalOpen(false)}
        onSaved={reload}
      />

      <UserModal
        isOpen={userModalOpen}
        item={editingUser}
        currentUsername={user?.username}
        onClose={() => setUserModalOpen(false)}
        onSaved={reload}
      />

      <StaffModal
        isOpen={staffModalOpen}
        item={editingStaff}
        onClose={() => setStaffModalOpen(false)}
        onSaved={reload}
      />

      <GalleryModal
        isOpen={galleryModalOpen}
        item={editingGallery}
        onClose={() => setGalleryModalOpen(false)}
        onSaved={reload}
      />

      <RegistrationDetailModal
        registration={selectedReg}
        trainings={trainings}
        onClose={() => setSelectedReg(null)}
        onStatusUpdate={handleStatusRequest}
      />

      <StatusNoteDialog
        target={noteDialogTarget}
        onClose={() => setNoteTarget(null)}
        onSubmit={async (note) => {
          if (!noteTarget) return;
          const ok = await actions.updateRegistrationStatus(
            noteTarget.id,
            noteTarget.status,
            note,
          );
          if (ok) setNoteTarget(null);
        }}
      />

      <ConfirmDialog
        isOpen={dialog.isOpen}
        title={dialog.title}
        message={dialog.message}
        onConfirm={dialog.onConfirm}
        onCancel={closeConfirm}
      />
    </div>
  );
};
