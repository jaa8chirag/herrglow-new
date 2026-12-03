import { LeadsScreen } from "../leads/LeadsScreen";

export default function BookingsPage(props: PageProps<"/admin/bookings">) {
  return <LeadsScreen searchParams={props.searchParams} kind="bookings" />;
}
