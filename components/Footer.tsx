"use client";

import Link from "next/link";
import Image from "next/image";
import { Mail, Phone, Globe, MapPin } from "lucide-react";

type FooterProps = {
  t: {
    preDiagnosis: string;
    scheduleAppointment: string;
    profile: string;
    copyright: string;
    footerDescription: string;
  };
};

const Footer = ({ t }: FooterProps) => {
  return (
    <footer className="border-t border-gray-200 bg-white dark:border-dark-500 dark:bg-dark-400">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-[2fr_1fr_1fr]">

          {/* NAVAL DOCTORS */}
          <div>
            <div className="flex items-center gap-2">
              <Image
                src="/assets/images/image.png"
                alt="Naval Doctors logo"
                width={32}
                height={32}
                className="h-8 w-8 object-contain"
              />

              <div>
                <h2 className="text-base font-bold text-gray-900 dark:text-white">
                  Naval Doctors
                </h2>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">
                  Healthcare Service, Inc.
                </p>
              </div>
            </div>

            <p className="mt-2 max-w-md text-xs leading-5 text-gray-500 dark:text-gray-400">
              {t.footerDescription}
            </p>
          </div>

          {/* ADDRESS */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
              Address
            </h3>

            <div className="mt-2 flex items-start gap-2 text-xs leading-5 text-gray-500 dark:text-gray-400">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-500" />
              <div>
                <p>Naval Doctors Healthcare Services Inc.</p>
                <p>457 Vicentillo St.</p>
                <p>Naval, Philippines</p>
              </div>
            </div>
          </div>

          {/* CONTACT */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
              Contact
            </h3>

            <div className="mt-2 space-y-2 text-xs text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-red-500" />
                <span>ndhsi2015@gmail.com</span>
              </div>

              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-red-500" />
                <span>0906 420 6087</span>
              </div>

              <div className="flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 shrink-0 text-red-500" />
                <span>navaldoctors.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* COPYRIGHT */}
        <div className="mt-4 border-t border-gray-200 pt-3 dark:border-dark-500">
          <p className="text-center text-[11px] text-gray-500 dark:text-gray-400">
            Naval Doctors &copy; {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;