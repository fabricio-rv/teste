"use client";

import { zodResolver } from "@hookform/resolvers/zod";
//import { RegisterState } from "@/utils/enums";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import type { DateRange } from "react-day-picker";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { queryKey } from "@/lib/react-query";
import { type FilterSchema, filterSchema } from "./schemas";

export const usePendingBusinessQueries = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState<DateRange | undefined>();

  const {
    control,
    handleSubmit,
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

  const { data } = useQuery({
    queryKey: [queryKey.userListPendingBusiness, page, search, period],
    queryFn: async () => {},
    placeholderData: keepPreviousData,
  });

  function handleClinkOnUser(id: number) {
    navigate(`/admin/users/pending-businesses/${id}`);
  }

  const onSubmit = (data: FilterSchema) => {
    setSearch(data.search);
    setPeriod(data.period);
  };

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
    data,
    table: {
      page,
      isInitialPage,
      goToPreviousPage,
    },
    handleClinkOnUser,
    handleSubmit: handleSubmit(onSubmit),
  };
};
