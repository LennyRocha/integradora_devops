import React from "react";

export default function usePaginationSearch() {
  const [query, setQuery] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [limit, setLimit] = React.useState(10);
  const [activeOnly, setActiveOnly] = React.useState(false);

  const handleQueryChange = (newQuery: string) => {
    setQuery(newQuery);
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  const handleActiveOnlyChange = (
    newActiveOnly: boolean,
  ) => {
    setActiveOnly(newActiveOnly);
    setPage(1);
  };

  return {
    query,
    page,
    limit,
    activeOnly,
    handleQueryChange,
    handlePageChange,
    handleLimitChange,
    handleActiveOnlyChange,
  };
}
