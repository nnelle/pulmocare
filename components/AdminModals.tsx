
"use client";

import TeleconsultationScheduleModal from "@/components/TeleconsultationScheduleModal";

type Appointment = {
  id: string;
  number: number;
  patient: string;
  patientId: string;
  patientRecordId?: string | null;
  disapprovalReason?: string | null;
  service: string;
  appointment: string;
  status: string;
  reason: string;
  preDiagnosis: string;
  prediagnosisResultId?: string | null;
  paymentStatus?: string | null;
  paymentReference?: string | null;
  gcashNumber?: string | null;
  consultationFee?: number | string | null;
  consultationDate?: string | null;
  consultationTime?: string | null;
  meetingLink?: string | null;
  finalFindings?: string | null;
  treatment?: string | null;
  recommendations?: string | null;
  createdAt: string;
  updatedAt?: string;
  isViewed: boolean;
  isRemoved?: boolean;
};

type DoctorFindings = {
  finalFindings: string;
  treatment: string;
  recommendations: string;
};

type AdminModalsProps = {
  // Appointment details
  selectedAppointment: Appointment | null;
  updating: boolean;
  actionError: string;
  gcashNumber: string;
  onGcashNumberChange: (value: string) => void;
  consultationFee: string;
  onConsultationFeeChange: (value: string) => void;
  meetingLink: string;
  isTeleconsultationAction: boolean;

  // Disapproval
  showDisapprovalDialog: boolean;
  disapprovalReason: string;
  onDisapprovalReasonChange: (value: string) => void;
  onCancelDisapproval: () => void;
  onConfirmDisapproval: () => void;
  

  // Patient details
  selectedPatient: any;
  onClosePatientDetails: () => void;

  // Doctor findings
  showDoctorFindings: boolean;
  findingsAppointment: Appointment | null;
  doctorFindings: DoctorFindings;
  savingFindings: boolean;
  onDoctorFindingsChange: (value: DoctorFindings) => void;
  onCloseDoctorFindings: () => void;
  onSaveDoctorFindings: () => void;

  // Schedule
  isScheduleModalOpen: boolean;
  onCloseScheduleModal: () => void;

  // Appointment actions
  onCloseAppointment: () => void;
  onRemoveAppointment: () => void;
  onApprove: () => void;
  onDisapprove: () => void;
  onMeetingLinkChange: (value: string) => void;
  onVerifyPayment: () => void;

  // Formatting
  formatAppointmentDate: (value?: string | null) => string;
  formatConsultationDate: (value?: string | null) => string;
  formatConsultationTime: (value?: string | null) => string;
  formatPrediction: (value: string) => string;
  getStatusClass: (status: string) => string;

  // Payment success
  showPaymentSuccess: boolean;
  onClosePaymentSuccess: () => void;
};

const PatientDetailItem = ({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) => (
  <div>
    <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
      {label}
    </p>
    <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-900 dark:text-white">
      {value || "—"}
    </p>
  </div>
);

const AdminModals = ({
  selectedAppointment,
  updating,
  actionError,
  gcashNumber,
  onGcashNumberChange,
  consultationFee,
  onConsultationFeeChange,
  meetingLink,
  isTeleconsultationAction,

  showDisapprovalDialog,
  disapprovalReason,
  onDisapprovalReasonChange,
  onCancelDisapproval,
  onConfirmDisapproval,

  selectedPatient,
  onClosePatientDetails,

  showDoctorFindings,
  findingsAppointment,
  doctorFindings,
  savingFindings,
  onDoctorFindingsChange,
  onCloseDoctorFindings,
  onSaveDoctorFindings,

  isScheduleModalOpen,
  onCloseScheduleModal,

  onCloseAppointment,
  onRemoveAppointment,
  onApprove,
  onDisapprove,
  onMeetingLinkChange,
  onVerifyPayment,
  showPaymentSuccess,
  onClosePaymentSuccess,

  formatAppointmentDate,
  formatConsultationDate,
  formatConsultationTime,
  formatPrediction,
  getStatusClass,

}: AdminModalsProps) => {

  // Check whether the teleconsultation approval fields are valid
  const isTeleconsultationApprovalInvalid =
  selectedAppointment?.service === "Teleconsultation" &&
  (
    !gcashNumber?.trim() ||
    !consultationFee?.trim() ||
    !Number.isFinite(Number(consultationFee)) ||
    Number(consultationFee) <= 0
  );

  return (
    <>
      {/* TELECONSULTATION SCHEDULE */}
      <TeleconsultationScheduleModal
        isOpen={isScheduleModalOpen}
        onClose={onCloseScheduleModal}
      />

      {/* ==========================================================
          APPOINTMENT DETAILS MODAL
      ========================================================== */}

      {selectedAppointment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 px-4 py-6 backdrop-blur-sm"
          onClick={() => {
            if (!updating) onCloseAppointment();
          }}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-2xl dark:border-dark-500 dark:bg-dark-400"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="shrink-0 border-b border-gray-100 px-6 py-5 dark:border-dark-500">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Appointment Details
                </h2>

                <button
                  type="button"
                  onClick={() => {
                    if (!updating) onCloseAppointment();
                  }}
                  disabled={updating}
                  className="text-2xl leading-none text-gray-400 hover:text-gray-600 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:text-gray-200"
                  aria-label="Close"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Patient
                  </p>
                  <p className="mt-1 break-words text-sm font-medium text-gray-900 dark:text-white">
                    {selectedAppointment.patient}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Service
                  </p>
                  <p className="mt-1 break-words text-sm text-gray-900 dark:text-white">
                    {selectedAppointment.service}
                  </p>
                </div>

                {selectedAppointment.service === "Teleconsultation" ? (
                  <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4 dark:border-blue-900/40 dark:bg-blue-950/20">
                    <p className="text-xs font-bold uppercase tracking-wide text-blue-600 dark:text-blue-300">
                      Teleconsultation Schedule
                    </p>

                    {selectedAppointment.consultationDate &&
                    selectedAppointment.consultationTime ? (
                      <div className="mt-3 space-y-3">
                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                            Patient-Selected Date
                          </p>
                          <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                            {formatConsultationDate(
                              selectedAppointment.consultationDate
                            )}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                            Patient-Selected Time
                          </p>
                          <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                            {formatConsultationTime(
                              selectedAppointment.consultationTime
                            )}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                            Google Meet
                          </p>

                          {selectedAppointment.meetingLink ? (
                            <a
                              href={selectedAppointment.meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 block break-all text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
                            >
                              {selectedAppointment.meetingLink}
                            </a>
                          ) : (
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                              Not yet provided
                            </p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                        No consultation slot has been selected.
                      </p>
                    )}
                  </div>
                ) : (
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      Appointment
                    </p>
                    <p className="mt-1 text-sm text-gray-900 dark:text-white">
                      {formatAppointmentDate(selectedAppointment.appointment)}
                    </p>
                  </div>
                )}

                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    Status
                  </p>
                  <div className="mt-1">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getStatusClass(
                        selectedAppointment.status
                      )}`}
                    >
                      {selectedAppointment.status}
                    </span>
                  </div>
                </div>

                {selectedAppointment.service === "Teleconsultation" && (
                  <div className="rounded-2xl border border-yellow-200 bg-yellow-50/70 p-4 dark:border-yellow-900/40 dark:bg-yellow-950/20">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Clinic GCash Number
                      </label>

                      {selectedAppointment.status === "Pending" ? (
                        <>
                          <input
                            type="tel"
                            value={gcashNumber}
                            onChange={(event) =>
                                onGcashNumberChange(event.target.value)
                            }
                            placeholder="Enter clinic GCash number"
                            className="w-full rounded-lg border border-gray-300 bg-white px-2 py-1 text-xs dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                          <p className="mt-0.5 text-xs font-bold text-gray-900 dark:text-white">
                            Enter the GCash number patients should use for teleconsultation payments.
                          </p>
                        </>
                      ) : (
                        <p className="rounded-lg border border-gray-200 bg-gray-100 px-3 py-2 text-sm font-semibold text-gray-900 dark:border-dark-500 dark:bg-dark-300 dark:text-white">
                          {selectedAppointment.gcashNumber || "Not provided"}
                        </p>
                      )}
                    </div>

                                          {/* CONSULTATION FEE */}
                    <div className="mt-4 space-y-2">
                      <label
                        htmlFor="consultationFee"
                        className="text-sm font-medium text-gray-700 dark:text-gray-300"
                      >
                        Consultation Fee (₱)
                      </label>

                      {selectedAppointment.status === "Pending" ? (
                        <input
                          id="consultationFee"
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={consultationFee}
                          onChange={(event) =>
                            onConsultationFeeChange(event.target.value)
                          }
                          placeholder="Enter consultation fee"
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:border-red-700 dark:focus:ring-red-900/30"
                        />
                      ) : (
                        <p className="rounded-lg border border-gray-200 bg-gray-100 px-3 py-2 text-sm font-semibold text-gray-900 dark:border-dark-500 dark:bg-dark-300 dark:text-white">
                          {selectedAppointment.consultationFee != null
                            ? `₱${Number(
                                selectedAppointment.consultationFee
                              ).toLocaleString("en-PH", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}`
                            : "Not provided"}
                        </p>
                      )}

                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        Enter the amount the patient must transfer through GCash.
                      </p>
                    </div>

                    <div className="mt-4 space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Patient GCash Reference Number
                      </label>
                      <p className="break-all rounded-lg border border-gray-200 bg-gray-100 px-3 py-2 text-sm font-semibold text-gray-900 dark:border-dark-500 dark:bg-dark-300 dark:text-white">
                        {selectedAppointment.paymentReference?.trim() ||
                          "Not yet submitted"}
                      </p>
                    </div>

                    {selectedAppointment.paymentStatus === "Pending" && (
                      <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">
                        Waiting for the patient to complete the GCash payment
                        and submit the payment reference.
                      </p>
                    )}

                    {selectedAppointment.paymentStatus === "Submitted" && (
                      <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">
                        The patient has submitted a payment reference.
                        Verify the payment and provide the Google Meet link
                        to finalize the consultation.
                      </p>
                    )}

                    {selectedAppointment.paymentStatus === "Paid" && (
                      <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">
                        Payment has been verified. The consultation is scheduled
                        and the Google Meet link has been provided.
                      </p>
                    )}
                  </div>
                )}

                <PatientDetailItem
                  label="Reason"
                  value={selectedAppointment.reason}
                />

                <PatientDetailItem
                  label="Pre-Diagnosis"
                  value={formatPrediction(selectedAppointment.preDiagnosis)}
                />

                {selectedAppointment.isRemoved && (
                  <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-600 dark:border-dark-500 dark:bg-dark-300 dark:text-gray-300">
                    This appointment has been removed from the main dashboard list.
                    It is still available through search.
                  </div>
                )}

                {actionError && (
                  <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
                    {actionError}
                  </div>
                )}
              </div>
            </div>

            <div className="shrink-0 border-t border-gray-100 px-6 py-5 dark:border-dark-500">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {selectedAppointment.status !== "Pending" ? (
                  <button
                    type="button"
                    onClick={onRemoveAppointment}
                    disabled={updating || selectedAppointment.isRemoved}
                    className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm font-bold text-gray-700 transition-all hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-dark-500 dark:bg-dark-300 dark:text-gray-200 dark:hover:bg-dark-500"
                  >
                    {selectedAppointment.isRemoved
                      ? "Removed from List"
                      : "Remove from List"}
                  </button>
                ) : (
                  <div />
                )}

                <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
                  {selectedAppointment.status === "Pending" && (
                    <>
                      <button
                        type="button"
                        onClick={onDisapprove}
                        disabled={updating || isTeleconsultationAction}
                        className="rounded-xl border border-red-300 bg-red-50 px-4 py-2 text-sm font-bold text-red-700 transition-all hover:-translate-y-0.5 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-800 dark:bg-red-950/20 dark:text-red-300 dark:hover:bg-red-950/40"
                      >
                        Disapprove
                      </button>

                      <button
                        type="button"
                        onClick={onApprove}
                        disabled={
                          updating ||
                          isTeleconsultationAction ||
                          isTeleconsultationApprovalInvalid
                        }
                        className="rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-red-500/20 transition-all hover:-translate-y-0.5 hover:from-red-700 hover:to-red-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {updating ? "Updating..." : "Approve"}
                      </button>
                    </>
                  )}

                  {selectedAppointment.service === "Teleconsultation" &&
                    selectedAppointment.status === "Approved" &&
                    selectedAppointment.paymentStatus === "Submitted" && (
                      <div className="w-full space-y-3 sm:w-auto sm:min-w-[280px]">
                        <div>
                          <label
                            htmlFor="adminMeetingLink"
                            className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200"
                          >
                            Google Meet Link
                          </label>

                          <input
                            id="adminMeetingLink"
                            type="url"
                            value={meetingLink}
                            onChange={(event) =>
                              onMeetingLinkChange(event.target.value)
                            }
                            placeholder="https://meet.google.com/xxx-xxxx-xxx"
                            disabled={isTeleconsultationAction}
                            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-dark-500 dark:bg-dark-300 dark:text-white dark:focus:border-red-700 dark:focus:ring-red-900/30"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={onVerifyPayment}
                          disabled={
                            updating ||
                            isTeleconsultationAction ||
                            !meetingLink.trim()
                          }
                          className="w-full rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-red-500/20 transition-all hover:-translate-y-0.5 hover:from-red-700 hover:to-red-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isTeleconsultationAction
                            ? "Verifying..."
                            : "Verify Payment"}
                        </button>
                      </div>
                    )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================================
          DISAPPROVAL REASON DIALOG
      ========================================================== */}

      {showDisapprovalDialog && selectedAppointment && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4 py-6 backdrop-blur-sm"
          onClick={() => {
            if (!updating) onCancelDisapproval();
          }}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-2xl dark:border-dark-500 dark:bg-dark-400"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="border-b border-gray-100 px-6 py-5 dark:border-dark-500">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Disapprove Appointment
              </h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Please provide a reason for disapproving this appointment.
              </p>
            </div>

            <div className="space-y-4 px-6 py-5">
              <div>
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  Patient
                </p>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  {selectedAppointment.patient}
                </p>
              </div>

              <div>
                <label
                  htmlFor="disapprovalReason"
                  className="mb-2 block text-sm font-semibold text-gray-900 dark:text-white"
                >
                  Reason
                </label>
                <textarea
                  id="disapprovalReason"
                  value={disapprovalReason}
                  onChange={(event) =>
                    onDisapprovalReasonChange(event.target.value)
                  }
                  disabled={updating}
                  rows={4}
                  placeholder="Enter the reason for disapproving this appointment..."
                  className="w-full resize-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-dark-500 dark:bg-dark-300 dark:text-white dark:focus:border-red-700 dark:focus:ring-red-900/30"
                />
              </div>

              {actionError && (
                <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
                  {actionError}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-gray-100 px-6 py-5 dark:border-dark-500">
              <button
                type="button"
                onClick={onCancelDisapproval}
                disabled={updating}
                className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm font-bold text-gray-700 transition-all hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-dark-500 dark:bg-dark-300 dark:text-gray-200 dark:hover:bg-dark-500"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={onConfirmDisapproval}
                disabled={updating || !disapprovalReason.trim()}
               className="rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-4 py-2 text-sm font-bold text-white shadow-lg shadow-red-500/20 transition-all hover:-translate-y-0.5 hover:from-red-700 hover:to-red-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
              >
                {updating ? "Disapproving..." : "Confirm Disapproval"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================================
          PATIENT DETAILS MODAL
      ========================================================== */}

      {selectedPatient && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-black/50 px-4 py-8 backdrop-blur-sm"
          onClick={onClosePatientDetails}
        >
          <div
            className="mx-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-gray-200/80 bg-white shadow-2xl dark:border-dark-500 dark:bg-dark-400"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5 dark:border-dark-500">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Patient Details
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Patient information and current appointment details
                </p>
              </div>

              <button
                type="button"
                onClick={onClosePatientDetails}
                className="text-2xl leading-none text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <div className="max-h-[75vh] overflow-y-auto px-6 py-6">
              <div className="mb-6 rounded-2xl border border-red-100 bg-gradient-to-r from-red-50 to-yellow-50 p-5 dark:border-red-900/30 dark:from-red-950/20 dark:to-yellow-950/10">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {[
                    selectedPatient.patient?.firstName,
                    selectedPatient.patient?.middleName,
                    selectedPatient.patient?.lastName,
                    selectedPatient.patient?.suffix,
                  ]
                    .filter(Boolean)
                    .join(" ")}
                </h3>

                {selectedPatient.patient?.relationshipToAccount && (
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <PatientDetailItem
                      label="Relationship to Account Owner"
                      value={
                        selectedPatient.patient?.relationshipToAccount
                          ? selectedPatient.patient.relationshipToAccount
                              .replace(/_/g, " ")
                              .replace(/\b\w/g, (char: string) => char.toUpperCase())
                          : "Account Holder"
                      }
                    />

                    <PatientDetailItem
                      label="Account Owner"
                      value={selectedPatient.accountOwnerName || "N/A"}
                    />
                  </div>
                )}
              </div>

              <section className="mb-6">
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                  Personal Information
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <PatientDetailItem label="First Name" value={selectedPatient.patient?.firstName} />
                  <PatientDetailItem label="Middle Name" value={selectedPatient.patient?.middleName} />
                  <PatientDetailItem label="Last Name" value={selectedPatient.patient?.lastName} />
                  <PatientDetailItem label="Suffix" value={selectedPatient.patient?.suffix} />
                  <PatientDetailItem label="Date of Birth" value={selectedPatient.patient?.dateOfBirth} />
                  <PatientDetailItem label="Gender" value={selectedPatient.patient?.gender} />
                  <PatientDetailItem label="Civil Status" value={selectedPatient.patient?.civilStatus} />
                  <PatientDetailItem label="Nationality" value={selectedPatient.patient?.nationality} />
                  <PatientDetailItem label="Phone" value={selectedPatient.patient?.phone} />

                  <div className="sm:col-span-2 lg:col-span-3">
                    <PatientDetailItem label="Address" value={selectedPatient.patient?.address} />
                  </div>
                </div>
              </section>

              <section className="mb-6 border-t border-gray-100 pt-6 dark:border-dark-500">
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                  Emergency Contact
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <PatientDetailItem label="Name" value={selectedPatient.patient?.emergencyContactName} />
                  <PatientDetailItem label="Relationship" value={selectedPatient.patient?.emergencyContactRelationship} />
                  <PatientDetailItem label="Phone" value={selectedPatient.patient?.emergencyContactPhone} />
                </div>
              </section>

              <section className="mb-6 border-t border-gray-100 pt-6 dark:border-dark-500">
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                  Insurance
                </h3>
                <PatientDetailItem label="Insurance" value={selectedPatient.patient?.insurance} />
              </section>

              <section className="mb-6 border-t border-gray-100 pt-6 dark:border-dark-500">
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                  Medical History
                </h3>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                  <PatientDetailItem label="Medical Conditions" value={selectedPatient.patient?.conditions} />
                  <PatientDetailItem label="Allergies" value={selectedPatient.patient?.allergies} />
                  <PatientDetailItem label="Current Medications" value={selectedPatient.patient?.medications} />
                  <PatientDetailItem label="Previous Hospitalization" value={selectedPatient.patient?.previousHospitalization} />
                  <PatientDetailItem label="Family Medication History" value={selectedPatient.patient?.familyMedicationHistory} />
                  <PatientDetailItem label="Additional Information" value={selectedPatient.patient?.additionalInformation} />
                </div>
              </section>

              <section className="mb-6 border-t border-gray-100 pt-6 dark:border-dark-500">
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                  Pre-Diagnosis Result
                </h3>

                {selectedPatient.preDiagnosis ? (
                  <div className="space-y-5">
                    <div className="rounded-2xl border border-gray-200/80 bg-gray-50/70 p-5 dark:border-dark-500 dark:bg-dark-300/60">
                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <p className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                            Pre-Diagnosis
                          </p>
                          <p className="mt-2 text-xl font-bold text-gray-900 dark:text-white">
                            {formatPrediction(selectedPatient.preDiagnosis?.prediction)}
                          </p>
                        </div>

                        <PatientDetailItem
                          label="Confidence"
                          value={
                            selectedPatient.preDiagnosis?.confidence !== undefined
                              ? `${selectedPatient.preDiagnosis.confidence}%`
                              : "—"
                          }
                        />

                        <div>
                          <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                            Status
                          </p>
                          <div className="mt-1">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                selectedPatient.preDiagnosis?.status === "urgent"
                                  ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                  : selectedPatient.preDiagnosis?.status === "valid"
                                  ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                  : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                              }`}
                            >
                              {selectedPatient.preDiagnosis?.status
                                ? selectedPatient.preDiagnosis.status
                                    .replaceAll("_", " ")
                                    .replace(/\b\w/g, (letter: string) =>
                                      letter.toUpperCase()
                                    )
                                : "—"}
                            </span>
                          </div>
                        </div>

                        <PatientDetailItem
                          label="Triage Level"
                          value={selectedPatient.preDiagnosis?.triageLevel}
                        />

                        <PatientDetailItem
                          label="Date"
                          value={
                            selectedPatient.preDiagnosis?.$createdAt
                              ? new Date(
                                  selectedPatient.preDiagnosis.$createdAt
                                ).toLocaleString("en-US", {
                                  month: "long",
                                  day: "numeric",
                                  year: "numeric",
                                  hour: "numeric",
                                  minute: "2-digit",
                                  hour12: true,
                                })
                              : "—"
                          }
                        />
                      </div>
                    </div>

                    <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm dark:border-dark-500 dark:bg-dark-400">
                      <h4 className="text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Symptoms Provided
                      </h4>
                      <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-gray-900 dark:text-white">
                        {selectedPatient.preDiagnosis?.symptoms || "—"}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-gray-200/80 bg-white p-5 shadow-sm dark:border-dark-500 dark:bg-dark-400">
                      <h4 className="mb-4 text-sm font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        Triage Information
                      </h4>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <PatientDetailItem
                          label="Red Flag"
                          value={
                            selectedPatient.preDiagnosis?.redFlag === true
                              ? "Yes"
                              : "No"
                          }
                        />
                        <PatientDetailItem
                          label="Respiratory Symptoms"
                          value={
                            selectedPatient.preDiagnosis?.respiratorySymptoms === true
                              ? "Yes"
                              : "No"
                          }
                        />
                      </div>
                    </div>

                    {selectedPatient.preDiagnosis?.redFlagMatches?.length > 0 && (
                      <div className="rounded-2xl border border-red-200 bg-red-50/80 p-5 shadow-sm dark:border-red-900/50 dark:bg-red-950/20">
                        <h4 className="text-sm font-bold uppercase tracking-wide text-red-700 dark:text-red-300">
                          Warning Signs Detected
                        </h4>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {selectedPatient.preDiagnosis.redFlagMatches.map(
                            (flag: string, index: number) => (
                              <span
                                key={`${flag}-${index}`}
                                className="rounded-full bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-700 dark:bg-red-500/20 dark:text-red-300"
                              >
                                {flag}
                              </span>
                            )
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-gray-200/80 bg-gray-50/70 p-5 dark:border-dark-500 dark:bg-dark-300/60">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      No pre-diagnosis result is associated with this appointment.
                    </p>
                  </div>
                )}
              </section>

              <section className="border-t border-gray-100 pt-6 dark:border-dark-500">
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
                  Current Appointment
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <PatientDetailItem
                    label="Service"
                    value={selectedPatient.appointmentRow?.service}
                  />
                  <PatientDetailItem
                    label="Appointment"
                    value={formatAppointmentDate(
                      selectedPatient.appointmentRow?.appointment
                    )}
                  />
                  <PatientDetailItem
                    label="Reason"
                    value={selectedPatient.appointmentRow?.reason}
                  />
                  <PatientDetailItem
                    label="Status"
                    value={selectedPatient.appointmentRow?.status}
                  />
                </div>
              </section>
            </div>

            <div className="flex justify-end border-t border-gray-100 px-6 py-5 dark:border-dark-500">
              <button
                type="button"
                onClick={onClosePatientDetails}
                className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm font-bold text-gray-700 transition-all hover:bg-gray-100 dark:border-dark-500 dark:bg-dark-300 dark:text-gray-200 dark:hover:bg-dark-500"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================================
          DOCTOR'S FINDINGS MODAL
      ========================================================== */}

      {showDoctorFindings && findingsAppointment && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={onCloseDoctorFindings}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-dark-500 dark:bg-dark-400"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5 dark:border-dark-500">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Doctor&apos;s Findings
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Record the clinical assessment for this appointment.
                </p>
              </div>

              <button
                type="button"
                onClick={onCloseDoctorFindings}
                className="text-2xl text-gray-500 hover:text-gray-800 dark:hover:text-white"
                aria-label="Close Doctor's Findings"
              >
                ×
              </button>
            </div>

            <div className="max-h-[65vh] space-y-5 overflow-y-auto px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
                  Patient
                </p>
                <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                  {findingsAppointment.patient}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                  Final Clinical Findings
                </label>
                <textarea
                  value={doctorFindings.finalFindings}
                  onChange={(event) =>
                    onDoctorFindingsChange({
                      ...doctorFindings,
                      finalFindings: event.target.value,
                    })
                  }
                  rows={3}
                  placeholder="Enter the doctor's clinical assessment..."
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100 dark:border-dark-500 dark:bg-dark-300 dark:text-white dark:focus:border-red-700 dark:focus:ring-red-900/30"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                  Treatment / Prescription
                </label>
                <textarea
                  value={doctorFindings.treatment}
                  onChange={(event) =>
                    onDoctorFindingsChange({
                      ...doctorFindings,
                      treatment: event.target.value,
                    })
                  }
                  rows={3}
                  placeholder="Enter treatment or management..."
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-dark-500 dark:bg-dark-300 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                  Recommendations / Follow-up
                </label>
                <textarea
                  value={doctorFindings.recommendations}
                  onChange={(event) =>
                    onDoctorFindingsChange({
                      ...doctorFindings,
                      recommendations: event.target.value,
                    })
                  }
                  rows={3}
                  placeholder="Enter recommendations or follow-up instructions..."
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 dark:border-dark-500 dark:bg-dark-300 dark:text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-dark-500">
              <button
                type="button"
                onClick={onCloseDoctorFindings}
                className="rounded-xl border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100 dark:border-dark-500 dark:text-gray-200 dark:hover:bg-dark-300"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={onSaveDoctorFindings}
                disabled={
                  savingFindings ||
                  !doctorFindings.finalFindings.trim()
                }
                className="rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-red-500/20 transition-all hover:-translate-y-0.5 hover:from-red-700 hover:to-red-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
              >
                {savingFindings ? "Saving..." : "Save Findings"}
              </button>
            </div>
          </div>
        </div>
      )}
            {/* ==========================================================
          PAYMENT SUCCESS MODAL
      ========================================================== */}

      {showPaymentSuccess && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-2xl dark:border-dark-500 dark:bg-dark-400">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
              <svg
                className="h-9 w-9 text-green-600 dark:text-green-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>

            <h2 className="mt-5 text-xl font-bold text-gray-900 dark:text-white">
              Payment Verified!
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-300">
              Payment verified successfully. The teleconsultation is now scheduled.
            </p>

            <button
              type="button"
              onClick={onClosePaymentSuccess}
              className="mt-7 w-full rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-red-500/20 transition-all hover:-translate-y-0.5 hover:from-red-700 hover:to-red-600 hover:shadow-xl"
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminModals;
