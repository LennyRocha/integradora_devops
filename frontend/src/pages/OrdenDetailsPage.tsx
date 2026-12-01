import React from "react";
import { useParams } from "react-router-dom";
import type { PageProps } from "../types/PageProps";

export default function OrdenDetailsPage({
  bread,
}: Readonly<PageProps>) {
  const { id } = useParams<{ id: string }>();
  React.useEffect(() => {
    console.log("id", id);
  }, [id]);
  return <div>OrdenDetailsPage</div>;
}
