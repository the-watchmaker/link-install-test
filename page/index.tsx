// Link Install Test: the page says that the Applet opened, so an install from a link can be
// checked to its end (rightplace-project docs/proposals/2026-12-21-install-links-design.md).

import { useEffect, useState } from "react";
import { defineApplet, defineViews, type AppletCtx } from "@rightplace/applet-sdk/v2";

const APPLET_ID = "@the-watchmaker/link-install-test";
const TYPE = "the-watchmaker.link-install-test.view";
const VERSION = "0.1.0";

function Page() {
  const [presses, setPresses] = useState(0);
  return (
    <div className="link-install-test" style={{ padding: 16, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 12 }}>
      <h2>Link Install Test {VERSION}</h2>
      <p className="link-install-test__status" data-rp-id="status" data-rp-type="the-watchmaker.link-install-test.status" data-rp-label="opened">
        This Applet was installed and opened.
      </p>
      <button className="link-install-test__press" onClick={() => setPresses((count) => count + 1)}>Press</button>
      <p className="link-install-test__presses">Pressed {presses} times</p>
    </div>
  );
}

function AddView({ ctx }: { ctx: AppletCtx }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { ctx.view?.setHeight(140); }, [ctx]);
  const create = async () => {
    setBusy(true);
    setError(null);
    try {
      const created = (await ctx.sdk.resources.create({
        projectId: ctx.projectId,
        name: "Link Install Test",
        resourceType: TYPE,
        provider: "local",
      } as never)) as { id: string };
      ctx.view?.close({ resourceId: created.id });
    } catch (e) {
      setError(String(e));
      setBusy(false);
    }
  };
  return (
    <div className="link-install-test-add" style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12 }}>
      <button className="link-install-test-add__create" disabled={busy} onClick={() => void create()}>
        {busy ? "Adding..." : "Add Link Install Test"}
      </button>
      {error && <p className="link-install-test-add__error" style={{ color: "red" }}>{error}</p>}
    </div>
  );
}

export const { mount } = defineApplet({
  id: APPLET_ID,
  bundleId: APPLET_ID,
  resourceTypes: [TYPE],
  render: defineViews({
    main: () => <Page />,
    tabs: { content: () => <Page /> },
    add: ({ ctx }) => <AddView ctx={ctx} />,
  }),
});
