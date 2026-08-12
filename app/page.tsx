import { getCategories } from "@/lib/projects";
import Portfolio from "./portfolio";

export default async function Home() {
  const categories = await getCategories();

  return <Portfolio categories={categories} />;
}
