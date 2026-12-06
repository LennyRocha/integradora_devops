import type { TableStyles } from "react-data-table-component";

export const tableStyles: TableStyles = {
  table: {
    style: {
      backgroundColor: "transparent",
    },
  },
  tableWrapper: {
    style: {
      backgroundColor: "transparent",
    },
  },
  headRow: {
    style: {
      minHeight: "48px",
      backgroundColor: "var(--color-background-950)",
      border: "1px solid var(--color-background-700)",
      borderTopLeftRadius: "0.25rem",
      borderTopRightRadius: "0.25rem",
    },
  },
  headCells: {
    style: {
      paddingLeft: "16px",
      paddingRight: "16px",
      fontSize: "12px",
      fontWeight: 700,
      textTransform: "uppercase",
      letterSpacing: "0.04em",
      color: "var(--color-surface-300)",
      textAlign: "left",
    },
  },
  rows: {
    style: {
      minHeight: "56px",
      backgroundColor: "transparent",
      borderBottom: "1px solid var(--color-background-700)",
      fontSize: "13px",
      color: "var(--color-surface-400)",
    },
    highlightOnHoverStyle: {
      backgroundColor: "var(--color-primary-500)",
      color: "#ffffff",
      cursor: "pointer",
    },
    selectedHighlightStyle: {
      backgroundColor: "var(--color-primary-500)",
      color: "#ffffff",
    },
  },
  cells: {
    style: {
      paddingLeft: "16px",
      paddingRight: "16px",
    },
  },
  pagination: {
    style: {
      minHeight: "56px",
      backgroundColor: "transparent",
      color: "var(--color-surface-400)",
      fontSize: "12px",
    },
    pageButtonsStyle: {
      borderRadius: "6px",
      height: "32px",
      width: "32px",
      padding: "4px",
      margin: "2px",
      cursor: "pointer",
      color: "var(--color-surface-300)",
      fill: "var(--color-surface-300)",
      backgroundColor: "transparent",
    },
  },
  subHeader: {
    style: {
      backgroundColor: "transparent",
      padding: "16px 0px",
    },
  },
  progress: {
    style: {
      backgroundColor: "transparent",
      color: "var(--color-surface-400)",
    },
  },
  noData: {
    style: {
      backgroundColor: "transparent",
      color: "var(--color-surface-400)",
    },
  },
};
