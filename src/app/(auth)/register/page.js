import RegisterForm from "@/components/auth/RegisterForm";

export const metadata = {
  title: "Join as a donor",
  description:
    "Create your free Hemora donor profile with your blood group, district and upazila so nearby patients can find you.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
