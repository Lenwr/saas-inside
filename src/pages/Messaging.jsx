import React, { useState, Fragment, useEffect } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { Plus, X } from "lucide-react";

import ConversationsList from "./ConversationsList";
import ChatWindow from "./ChatWindow";
import UsersList from "./UsersList";
import { useAuth } from "../context/AuthContext";

const Messaging = () => {
  const { currentUser, loading } = useAuth();
  const [activeChatUser, setActiveChatUser] = useState(null);
  const [isMobileModalOpen, setIsMobileModalOpen] = useState(false);
  const [isStartConvModalOpen, setIsStartConvModalOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Gérer la détection mobile
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const openChat = (user) => {
    setActiveChatUser(user);
    if (isMobile) setIsMobileModalOpen(true);
  };

  const closeChatModal = () => {
    setIsMobileModalOpen(false);
    setActiveChatUser(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[80vh] text-gray-500">
        Chargement de la messagerie...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="flex items-center justify-center h-[80vh] text-red-500">
        Veuillez vous connecter pour accéder à la messagerie.
      </div>
    );
  }

  return (
    <div className="flex max-w-5xl m-2 h-[90vh] shadow-md rounded-xl bg-white overflow-hidden border">

      {/* Liste des conversations */}
      <div className="w-full md:w-1/3 border-r overflow-y-auto">
        {/* Header + bouton pour démarrer une nouvelle conversation */}
        <div className="flex items-center justify-between p-3 border-b bg-white sticky top-0 z-10">
          <h3 className="text-lg font-semibold text-gray-800">Conversations</h3>
          <button
            onClick={() => setIsStartConvModalOpen(true)}
            className="text-blue-600 hover:text-blue-800 transition"
            title="Nouvelle conversation"
          >
            <Plus className="w-6 h-6" />
          </button>
        </div>

        {/* Liste */}
        <ConversationsList
          currentUser={currentUser}
          onSelectConversation={openChat}
        />
      </div>

      {/* ChatWindow côté droit pour desktop */}
      {!isMobile && (
        <div className="flex-1 bg-gray-50">
          {activeChatUser ? (
            <ChatWindow currentUser={currentUser} otherUser={activeChatUser} />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400 text-center px-4">
              Sélectionnez une conversation pour commencer à discuter.
            </div>
          )}
        </div>
      )}

      {/* Modal Chat (mobile uniquement) */}
      <Dialog open={isMobileModalOpen} onClose={closeChatModal} className="relative z-50 md:hidden">
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" />
        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-2">
            <Dialog.Panel className="w-full h-screen bg-white shadow-xl rounded-lg overflow-hidden flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between p-3 border-b">
                <h3 className="text-base font-semibold text-gray-700">Conversation</h3>
                <button onClick={closeChatModal}>
                  <X className="w-5 h-5 text-gray-600" />
                </button>
              </div>

              {/* Chat content */}
              <div className="flex-1 overflow-y-auto">
                {activeChatUser && (
                  <ChatWindow
                    currentUser={currentUser}
                    otherUser={activeChatUser}
                    isMobile
                  />
                )}
              </div>
            </Dialog.Panel>
          </div>
        </div>
      </Dialog>

      {/* Modal de démarrage d'une nouvelle conversation */}
      <Transition appear show={isStartConvModalOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => setIsStartConvModalOpen(false)}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-200"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-200"
                enterFrom="translate-y-4 opacity-0"
                enterTo="translate-y-0 opacity-100"
                leave="ease-in duration-150"
                leaveFrom="translate-y-0 opacity-100"
                leaveTo="translate-y-4 opacity-0"
              >
                <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">Nouvelle conversation</h3>
                    <button onClick={() => setIsStartConvModalOpen(false)}>
                      <X className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>

                  <UsersList
                    onSelectUser={(user) => {
                      setActiveChatUser(user);
                      setIsStartConvModalOpen(false);
                      if (isMobile) {
                        setIsMobileModalOpen(true);
                      }
                    }}
                  />
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
};

export default Messaging;
