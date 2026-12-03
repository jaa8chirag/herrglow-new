import { LeadDetailScreen } from "../../leads/[id]/LeadDetailScreen";

export default function BookingDetail(props: PageProps<"/admin/bookings/[id]">) {
  return <LeadDetailScreen params={props.params} kind="bookings" />;
}
