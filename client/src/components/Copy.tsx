/** Renders site copy and marks [bracketed] placeholders so they stand out. */
export default function Copy({ children }: { children: string }) {
  return children.split(/(\[[^[\]]+\])/).map((part, i) =>
    part.startsWith("[") ? (
      <span key={i} className="todo">
        {part.slice(1, -1)}
      </span>
    ) : (
      part
    ),
  );
}
