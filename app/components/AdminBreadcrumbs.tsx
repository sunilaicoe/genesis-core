"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, Home, Shield } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ElementType;
}

interface AdminBreadcrumbsProps {
  items: BreadcrumbItem[];
}

export default function AdminBreadcrumbs({ items }: AdminBreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex items-center gap-1.5 text-sm">
        {/* Home */}
        <li>
          <Link
            href="/"
            className="flex items-center gap-1.5 text-gray-400 hover:text-gray-700 transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
        </li>

        <li>
          <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
        </li>

        {/* Admin root */}
        <li>
          <Link
            href="/home/dashboard"
            className="flex items-center gap-1.5 text-gray-400 hover:text-gray-700 transition-colors"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Admin</span>
          </Link>
        </li>

        {/* Dynamic items */}
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const Icon = item.icon;

          return (
            <React.Fragment key={item.label}>
              <li>
                <ChevronRight className="w-3.5 h-3.5 text-gray-300" />
              </li>
              <li>
                {isLast || !item.href ? (
                  <span className="flex items-center gap-1.5 text-gray-900 font-medium">
                    {Icon && <Icon className="w-3.5 h-3.5" />}
                    {item.label}
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className="flex items-center gap-1.5 text-gray-400 hover:text-gray-700 transition-colors"
                  >
                    {Icon && <Icon className="w-3.5 h-3.5" />}
                    {item.label}
                  </Link>
                )}
              </li>
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
