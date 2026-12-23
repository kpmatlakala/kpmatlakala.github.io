import type { GetServerSideProps } from "next";
import { getPortalOrigins, isOriginHost } from "@/lib/portal-origins";

export const getServerSideProps: GetServerSideProps = async ({ req }) => {
  const { admin, auth, publicSite } = getPortalOrigins();
  const destination = isOriginHost(req.headers.host, admin) ||
    isOriginHost(req.headers.host, auth) ? auth + "/login" : publicSite + "/";
  return { redirect: { destination, permanent: false } };
};

export default function LegacyAdminLogin() {
  return null;
}
