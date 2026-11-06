"use client";

import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";
import {
  Bell,
  CalendarCheck,
  CalendarX,
  Check,
  CreditCard,
  Loader2,
  X,
  ExternalLink,
} from "lucide-react";

import {
  getNotifications,
  markNotificationAsRead,
  submitTeleconsultationPayment,
} from "@/lib/actions/auth.actions";


type NotificationItem = {
  $id: string;
  userId: string;
  appointmentId: string | null;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  $createdAt: string;
};

export default function PatientNotifications() {
  const [notifications, setNotifications] = useState<
    NotificationItem[]
  >([]);

  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [readingId, setReadingId] = useState<string | null>(
    null
  );

  // =====================================================
  // PAYMENT MODAL
  // =====================================================

  const [showPaymentModal, setShowPaymentModal] =
    useState(false);

  const [selectedNotification, setSelectedNotification] =
    useState<NotificationItem | null>(null);

  const [paymentReference, setPaymentReference] =
    useState("");

  const [paymentError, setPaymentError] = useState("");

  const [paymentSuccess, setPaymentSuccess] =
    useState("");

  const [isSubmittingPayment, setIsSubmittingPayment] =
    useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  // =====================================================
  // LOAD NOTIFICATIONS
  // =====================================================

    const loadNotifications = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);

      const result = await getNotifications();

      const formatted: NotificationItem[] = (
        result || []
      ).map((notification: any) => ({
        $id: notification.$id,
        userId: notification.userId || "",
        appointmentId:
          notification.appointmentId || null,
        type: notification.type || "",
        title: notification.title || "",
        message: notification.message || "",
        isRead: Boolean(notification.isRead),
        $createdAt:
          notification.$createdAt || "",
      }));

      setNotifications(formatted);
    } catch (error) {
      console.error(
        "LOAD NOTIFICATIONS ERROR:",
        error
      );
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  // INITIAL LOAD + AUTOMATIC NOTIFICATION REFRESH

  useEffect(() => {
    void loadNotifications(true);

    const interval = window.setInterval(() => {
      void loadNotifications(false);
    }, 5000);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  // =====================================================
  // CLOSE DROPDOWN WHEN CLICKING OUTSIDE
  // =====================================================

  useEffect(() => {
    const handleOutsideClick = (
      event: MouseEvent
    ) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(
          event.target as Node
        )
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  // =====================================================
  // UNREAD COUNT
  // =====================================================

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  // =====================================================
  // TELECONSULTATION NOTIFICATION
  // =====================================================

  const isTeleconsultationNotification = (
    notification: NotificationItem
  ) => {
    const text = `
      ${notification.type}
      ${notification.title}
      ${notification.message}
    `.toLowerCase();

    return (
      text.includes("teleconsultation") ||
      text.includes("teleconsult")
    );
  };

  // =====================================================
  // APPROVED NOTIFICATION
  // =====================================================

  const isApprovedNotification = (
    notification: NotificationItem
  ) => {
    const text = `
      ${notification.type}
      ${notification.title}
      ${notification.message}
    `.toLowerCase();

    return (
      text.includes("approved") ||
      text.includes("approval")
    );
  };

  // =====================================================
  // SHOW PAYMENT BUTTON
  // =====================================================

  const shouldShowPaymentButton = (
    notification: NotificationItem
  ) => {
    if (!notification.appointmentId) {
      return false;
    }

    const type = notification.type.toLowerCase();

    const text = `
      ${notification.type}
      ${notification.title}
      ${notification.message}
    `.toLowerCase();

    // Never show payment action for disapproved requests.
    if (
      type.includes("disapproved") ||
      type.includes("rejected") ||
      text.includes("disapproved") ||
      text.includes("rejected") ||
      text.includes("not approved")
    ) {
      return false;
    }

    // Hide payment action after payment submission.
    if (
      type === "teleconsultation_payment_submitted"
    ) {
      return false;
    }

    return (
      isTeleconsultationNotification(notification) &&
      isApprovedNotification(notification)
    );
  };

  // =====================================================
  // MARK AS READ
  // =====================================================

  const markAsRead = async (
    notification: NotificationItem
  ) => {
    if (notification.isRead) {
      return;
    }

    try {
      setReadingId(notification.$id);

      await markNotificationAsRead(
        notification.$id
      );

      setNotifications((current) =>
        current.map((item) =>
          item.$id === notification.$id
            ? {
                ...item,
                isRead: true,
              }
            : item
        )
      );
    } catch (error) {
      console.error(
        "MARK AS READ ERROR:",
        error
      );
    } finally {
      setReadingId(null);
    }
  };

  // =====================================================
  // CLICK NOTIFICATION
  // =====================================================

  const handleNotificationClick = (
    notification: NotificationItem
  ) => {
    console.log(
      "NOTIFICATION CLICKED:",
      notification
    );

    // Mark notification as read.
    void markAsRead(notification);
  };

  // =====================================================
  // OPEN PAYMENT MODAL
  // =====================================================

  const openPaymentModal = (
    notification: NotificationItem
  ) => {
    console.log(
      "OPEN PAYMENT MODAL:",
      notification
    );

    if (!notification.appointmentId) {
      console.error(
        "NO APPOINTMENT ID:",
        notification
      );

      setPaymentError(
        "This notification does not contain an appointment ID."
      );

      return;
    }

    // Close notification dropdown.
    setIsOpen(false);

    // Store notification.
    setSelectedNotification(notification);

    // Reset form.
    setPaymentReference("");
    setPaymentError("");
    setPaymentSuccess("");

    // Open popup immediately.
    setShowPaymentModal(true);

    // Mark notification as read.
    if (!notification.isRead) {
      void markAsRead(notification);
    }
  };

  // =====================================================
  // CLOSE PAYMENT MODAL
  // =====================================================

  const closePaymentModal = () => {
    if (isSubmittingPayment) {
      return;
    }

    setShowPaymentModal(false);
    setSelectedNotification(null);
    setPaymentReference("");
    setPaymentError("");
    setPaymentSuccess("");
  };

  // =====================================================
  // SUBMIT PAYMENT
  // =====================================================

  const handleSubmitPayment = async () => {
    if (!selectedNotification) {
      setPaymentError(
        "No appointment was selected."
      );
      return;
    }

    if (
      !selectedNotification.appointmentId
    ) {
      setPaymentError(
        "Appointment ID is missing."
      );
      return;
    }

    const reference =
      paymentReference.trim();

    if (!reference) {
      setPaymentError(
        "Please enter your GCash payment reference number."
      );
      return;
    }

    try {
      setIsSubmittingPayment(true);
      setPaymentError("");
      setPaymentSuccess("");

      const result =
        await submitTeleconsultationPayment({
          appointmentId:
            selectedNotification.appointmentId,
          paymentReference: reference,
          
        });

      if (!result?.success) {
        throw new Error(
          "Payment submission failed."
        );
      }

      setPaymentSuccess(
        "Payment reference submitted successfully."
      );

      setNotifications((current) =>
        current.map((item) =>
          item.$id ===
          selectedNotification.$id
            ? {
                ...item,
                type:
                  "teleconsultation_payment_submitted",
                title:
                  "Payment Submitted",
                message:
                  "Your GCash payment reference has been submitted successfully. Please wait for the clinic to verify your payment.",
              }
            : item
        )
      );

      setTimeout(() => {
        setShowPaymentModal(false);
        setSelectedNotification(null);
        setPaymentReference("");
        setPaymentSuccess("");
      }, 1500);
    } catch (error: any) {
      console.error(
        "SUBMIT PAYMENT ERROR:",
        error
      );

      setPaymentError(
        error?.message ||
          "Failed to submit payment. Please try again."
      );
    } finally {
      setIsSubmittingPayment(false);
    }
  };

  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDate = (dateValue: string) => {
    if (!dateValue) {
      return "";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    return date.toLocaleString("en-PH", {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };  

  // =====================================================
  // RENDER MESSAGE WITH CLICKABLE GOOGLE MEET LINK
  // =====================================================

  const renderNotificationMessage = (
    notification: NotificationItem
  ) => {
    const message = notification.message;

    // Find Google Meet URL.
    const urlRegex =
      /https?:\/\/meet\.google\.com\/[^\s]+/gi;

    const matches =
      message.match(urlRegex);

    if (!matches || matches.length === 0) {
      return (
        <p className="whitespace-pre-line break-words">
          {message}
        </p>
      );
    }

    let remainingMessage = message;

    const parts: React.ReactNode[] = [];

    matches.forEach((url, index) => {
      const position =
        remainingMessage.indexOf(url);

      if (position === -1) {
        return;
      }

      const before =
        remainingMessage.substring(
          0,
          position
        );

      if (before) {
        parts.push(
          <span key={`text-${index}`}>
            {before}
          </span>
        );
      }

      parts.push(
        <a
          key={`meet-${index}`}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(event) => {
            // Prevent notification click.
            event.stopPropagation();
          }}
          className="
            mt-2
            inline-flex
            items-center
            gap-1.5
            rounded-lg
            bg-blue-50
            px-3
            py-2
            text-xs
            font-semibold
            text-blue-700
            underline
            decoration-blue-300
            underline-offset-2
            transition
            hover:bg-blue-100
            hover:text-blue-800
            dark:bg-blue-950/30
            dark:text-blue-300
            dark:hover:bg-blue-950/50
          "
        >
          <ExternalLink className="h-3.5 w-3.5" />

          Join Google Meet
        </a>
      );

      remainingMessage =
        remainingMessage.substring(
          position + url.length
        );
    });

    if (remainingMessage) {
      parts.push(
        <span key="remaining">
          {remainingMessage}
        </span>
      );
    }

    return (
      <p className="whitespace-pre-line break-words">
        {parts}
      </p>
    );
  };

  // =====================================================
  // ICON
  // =====================================================

  const getNotificationIcon = (
    type: string
  ) => {
    if (
      type === "appointment_approved"
    ) {
      return (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 dark:bg-green-950/40">
          <CalendarCheck className="h-5 w-5 text-green-600 dark:text-green-400" />
        </div>
      );
    }

    if (
      type === "appointment_disapproved"
    ) {
      return (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 dark:bg-red-950/40">
          <CalendarX className="h-5 w-5 text-red-600 dark:text-red-400" />
        </div>
      );
    }

    if (
      type ===
      "teleconsultation_payment_submitted"
    ) {
      return (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-950/40">
          <CreditCard className="h-5 w-5 text-blue-600 dark:text-blue-400" />
        </div>
      );
    }

    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 dark:bg-dark-500">
        <Bell className="h-5 w-5 text-gray-600 dark:text-gray-300" />
      </div>
    );
  };

  // =====================================================
  // MAIN RETURN
  // =====================================================

  return (
    <>
      {/* =================================================
          NOTIFICATION BUTTON
      ================================================= */}

      <div
        ref={dropdownRef}
        className="relative"
      >
        <button
          type="button"
          onClick={() =>
            setIsOpen((value) => !value)
          }
          className="
            relative
            flex
            h-10
            w-10
            items-center
            justify-center
            rounded-xl
            text-gray-700
            transition
            hover:bg-white/80
            hover:text-red-700
            dark:text-gray-200
            dark:hover:bg-dark-300
            dark:hover:text-red-400
          "
        >
          <Bell className="h-5 w-5" />

          {unreadCount > 0 && (
            <span className="absolute right-1 top-1 flex min-h-[17px] min-w-[17px] items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">
              {unreadCount > 99
                ? "99+"
                : unreadCount}
            </span>
          )}
        </button>

        {/* =================================================
            NOTIFICATION DROPDOWN
        ================================================= */}

        {isOpen && (
          <div
            className="
              absolute
              right-0
              top-full
              z-[100]
              mt-3
              w-[360px]
              max-w-[calc(100vw-2rem)]
              rounded-2xl
              border
              border-yellow-200
              bg-white
              shadow-2xl
              dark:border-dark-500
              dark:bg-dark-400
            "
          >
            {/* HEADER */}

            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-4 dark:border-dark-500">
              <div>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                  Notifications
                </h3>

                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Appointment updates
                </p>
              </div>

              {unreadCount > 0 && (
                <span className="rounded-full bg-red-100 px-2.5 py-1 text-[11px] font-semibold text-red-700 dark:bg-red-950/40 dark:text-red-300">
                  {unreadCount} unread
                </span>
              )}
            </div>

            {/* =================================================
                SCROLLABLE LIST
            ================================================= */}

            <div className="max-h-[420px] overflow-y-auto overscroll-contain">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-5 w-5 animate-spin text-red-500" />
                </div>
              ) : notifications.length ===
                0 ? (
                <div className="px-6 py-12 text-center">
                  <Bell className="mx-auto mb-3 h-8 w-8 text-gray-400" />

                  <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                    No notifications
                  </p>
                </div>
              ) : (
                notifications.map(
                  (notification) => {
                    const showPayment =
                      shouldShowPaymentButton(
                        notification
                      );

                    return (
                      <div
                        key={notification.$id}
                        onClick={() =>
                          handleNotificationClick(
                            notification
                          )
                        }
                        className={`
                          flex
                          cursor-pointer
                          gap-3
                          border-b
                          border-gray-100
                          px-4
                          py-4
                          transition
                          hover:bg-gray-50
                          dark:border-dark-500
                          dark:hover:bg-dark-300
                          ${
                            notification.isRead
                              ? "bg-white dark:bg-dark-400"
                              : "bg-red-50/50 dark:bg-red-950/10"
                          }
                        `}
                      >
                        {/* ICON */}

                        {getNotificationIcon(
                          notification.type
                        )}

                        {/* CONTENT */}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                              {
                                notification.title
                              }
                            </h4>

                            {!notification.isRead && (
                              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-red-600" />
                            )}
                          </div>

                          {/* MESSAGE */}

                          <div className="mt-1 text-sm leading-5 text-gray-600 dark:text-gray-300">
                            {renderNotificationMessage(
                              notification
                            )}
                          </div>

                          {/* =================================================
                              GCASH BUTTON
                          ================================================= */}

                          {showPayment && (
                            <button
                              type="button"
                              onClick={(event) => {
                                event.preventDefault();
                                event.stopPropagation();

                                openPaymentModal(
                                  notification
                                );
                              }}
                              className="
                                mt-3
                                flex
                                w-full
                                cursor-pointer
                                items-center
                                justify-center
                                gap-2
                                rounded-lg
                                bg-red-600
                                px-3
                                py-2.5
                                text-xs
                                font-bold
                                text-white
                                transition
                                hover:bg-red-700
                                active:scale-[0.98]
                              "
                            >
                              <CreditCard className="h-4 w-4" />

                              Enter GCash
                              Reference
                            </button>
                          )}

                          {/* =================================================
                              PAYMENT SUBMITTED
                          ================================================= */}

                          {notification.type ===
                            "teleconsultation_payment_submitted" && (
                            <div className="mt-3 rounded-lg bg-blue-50 px-3 py-2 dark:bg-blue-950/20">
                              <p className="text-xs font-semibold text-blue-700 dark:text-blue-300">
                                Payment Submitted
                              </p>

                              <p className="mt-1 text-[11px] text-blue-600 dark:text-blue-400">
                                Waiting for clinic
                                verification.
                              </p>
                            </div>
                          )}

                          {/* DATE */}

                          <p className="mt-2 text-[11px] text-gray-400 dark:text-gray-500">
                            {formatDate(
                              notification.$createdAt
                            )}
                          </p>
                        </div>

                        {/* =================================================
                            MARK AS READ
                        ================================================= */}

                        {!notification.isRead && (
                          <button
                            type="button"
                            disabled={
                              readingId ===
                              notification.$id
                            }
                            onClick={(event) => {
                              event.preventDefault();
                              event.stopPropagation();

                              markAsRead(
                                notification
                              );
                            }}
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-dark-300"
                          >
                            {readingId ===
                            notification.$id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Check className="h-3.5 w-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    );
                  }
                )
              )}
            </div>
          </div>
        )}
      </div>

      {/* =====================================================
          GCASH PAYMENT MODAL
      ===================================================== */}

{showPaymentModal &&
  typeof document !== "undefined" &&
  createPortal(
    <div
      className="
        fixed
        inset-0
        z-[99999]
        flex
        h-[100dvh]
        w-full
        items-center
        justify-center
        overflow-y-auto
        bg-black/60
        p-4
      "
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          closePaymentModal();
        }
      }}
    >
    <div
      className="
        relative
        z-[100000]
        my-8
        w-full
        max-w-md
        rounded-2xl
        bg-white
        shadow-2xl
        dark:bg-dark-400
      "
      onMouseDown={(event) =>
        event.stopPropagation()
      }
    >
            {/* HEADER */}

            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-dark-500">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 dark:bg-red-950/40">
                  <CreditCard className="h-5 w-5 text-red-600 dark:text-red-400" />
                </div>

                <div>
                  <h2 className="text-base font-bold text-gray-900 dark:text-white">
                    GCash Payment
                  </h2>

                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Payment reference
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={
                  closePaymentModal
                }
                disabled={
                  isSubmittingPayment
                }
                className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-dark-300"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* CONTENT */}

            <div className="px-5 py-5">
              <div className="rounded-xl bg-gray-50 p-4 dark:bg-dark-500">
                <p className="whitespace-pre-line text-sm leading-5 text-gray-700 dark:text-gray-200">
                  {selectedNotification?.message}
                </p>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="gcash-payment-reference"
                  className="mb-2 block text-sm font-semibold text-gray-800 dark:text-gray-200"
                >
                  GCash Payment Reference
                  Number
                </label>

                <input
                  id="gcash-payment-reference"
                  type="text"
                  value={paymentReference}
                  onChange={(event) => {
                    setPaymentReference(
                      event.target.value
                    );

                    setPaymentError("");
                  }}
                  placeholder="Enter GCash reference number"
                  autoComplete="off"
                  autoFocus
                  disabled={
                    isSubmittingPayment
                  }
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 dark:border-dark-500 dark:bg-dark-300 dark:text-white"
                />

                {paymentError && (
                  <p className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
                    {paymentError}
                  </p>
                )}

                {paymentSuccess && (
                  <p className="mt-2 text-xs font-medium text-green-600 dark:text-green-400">
                    {paymentSuccess}
                  </p>
                )}
              </div>
            </div>

            {/* FOOTER */}

            <div className="flex gap-3 border-t border-gray-100 px-5 py-4 dark:border-dark-500">
              <button
                type="button"
                onClick={
                  closePaymentModal
                }
                disabled={
                  isSubmittingPayment
                }
                className="flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-dark-500 dark:text-gray-200 dark:hover:bg-dark-300"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={
                  handleSubmitPayment
                }
                disabled={
                  isSubmittingPayment ||
                  !paymentReference.trim()
                }
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmittingPayment ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    Submit Payment
                  </>
                )}
              </button>
            </div>
          </div>
        </div>,
         document.body
      )}
    </>
  );
}