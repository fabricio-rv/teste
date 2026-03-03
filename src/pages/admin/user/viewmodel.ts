"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { type FilterSchema, filterSchema } from "./schemas";

export const useUser = () => {
  const [page, setPage] = useState(1);
  const {
    control,
    formState: { errors },
  } = useForm<FilterSchema>({
    resolver: zodResolver(filterSchema),
    defaultValues: {
      search: "",
      period: {
        from: undefined,
        to: undefined,
      },
    },
  });

  const isInitialPage = useMemo(() => page <= 1, [page]);

  function goToPreviousPage() {
    if (isInitialPage) return;
    setPage((prevPage) => prevPage - 1);
  }

  return {
    form: {
      control,
      errors,
    },
    table: {
      page,
      isInitialPage,
      goToPreviousPage,
      setPage,
    },
  };
};
