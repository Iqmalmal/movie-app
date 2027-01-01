export function SetupNotice({ message }: { message: string }) {
  return (
    <div className="mx-auto max-w-[720px] px-6 py-24 text-center">
      <h1 className="text-[28px] font-semibold text-white">Mal-VHS needs a TMDB token</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-[#b3b3b3]">{message}</p>
      <p className="mt-4 text-[13px] text-[#8c8c8c]">
        Add <code className="text-white">TMDB_TOKEN</code> to <code className="text-white">app/.env.local</code> and restart the dev server.
      </p>
    </div>
  );
}
