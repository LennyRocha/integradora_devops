import { AutoSkeleton } from "auto-skeleton-react";

const LoadingWrapper = ({
  loading = false,
  children,
}: {
  loading: boolean;
  children: React.ReactNode;
}) =>
  !loading ? (
    children
  ) : (
    <AutoSkeleton
      loading={loading}
      config={{
        baseColor: "#3b414a",
        borderRadius: 4,
        minTextHeight: 12,
        maxDepth: 10,
      }}
    >
      {children}
    </AutoSkeleton>
  );

export default LoadingWrapper;
