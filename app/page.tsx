"use client";

import { type Alpine } from "alpinejs";
import { Activity, HTMLAttributes, useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    /** Alpine will inject itself to the window object on start */
    Alpine: Alpine;
  }
}

/** Defines the Alpine's component state/data
 *  @see https://alpinejs.dev/globals/alpine-data
 */
const alpineData = {
  carousel: () => ({
    /** Automatically start the autoplay on init
     *  @see https://alpinejs.dev/directives/init
     */
    init() {
      this.startAutoplay();
    },
    index: 1,
    maxPage: 5,
    imageSrc() {
      return `https://picsum.photos/800/400?random=${this.index}`;
    },
    autoPlayIntervalId: null as number | null,
    startAutoplay() {
      this.stopAutoplay();
      this.autoPlayIntervalId = window.setInterval(() => {
        this.next();
      }, 3000);
    },
    stopAutoplay() {
      if (this.autoPlayIntervalId) {
        clearInterval(this.autoPlayIntervalId);
        this.autoPlayIntervalId = null;
      }
    },
    next() {
      if (this.index >= this.maxPage) {
        this.index = 1;
      } else {
        this.index++;
      }
    },
    prev() {
      if (this.index > 1) {
        this.index--;
      } else {
        this.index = this.maxPage;
      }
    },
    goTo(targetIndex: number) {
      this.index = targetIndex;
    },
  }),
};

/** A helper type to avoid using `@ts-expect-error` on each bindings
 *  this also matches the types of data the binding should use,
 *  avoiding undefined something issues.
 */
type AlpineContext<K extends keyof typeof alpineData> = ReturnType<
  (typeof alpineData)[K]
>;

/** Defines the binding used for components using Alpine
 *  @see https://alpinejs.dev/globals/alpine-bind
 */
const alpineBinds = {
  imgCarousel: () => ({
    ":src"(this: AlpineContext<"carousel">) {
      return this.imageSrc();
    },
    ":key"(this: AlpineContext<"carousel">) {
      return `image-${this.index}`;
    },
    ":alt"(this: AlpineContext<"carousel">) {
      return `Carousel image with index ${this.index}`;
    },
  }),
  prevCarousel: () => ({
    "@click"(this: AlpineContext<"carousel">) {
      this.prev();
    },
  }),
  nextCarousel: () => ({
    "@click"(this: AlpineContext<"carousel">) {
      this.next();
    },
  }),
  dotIndicator: (index: number) => ({
    "@click"(this: AlpineContext<"carousel">) {
      this.goTo(index);
    },
    ":class"(this: AlpineContext<"carousel">) {
      return this.index === index
        ? "bg-white w-8"
        : "bg-white/50 hover:bg-white/75";
    },
  }),
  carouselContainer: () => ({
    "@mouseenter"(this: AlpineContext<"carousel">) {
      this.stopAutoplay();
    },
    "@mouseleave"(this: AlpineContext<"carousel">) {
      this.startAutoplay();
    },
  }),
};

/** Helper type for a valid x-bind strings.
 *  @description An `x-bind` strings can be the binding name
 *  or it can be a binding name function.
 *  @example x-bind="bindingName"
 *  @example x-bind="bindingName(args)"
 */
type AlpineBindPatterns = {
  [K in keyof typeof alpineBinds]: Parameters<
    (typeof alpineBinds)[K]
  > extends []
    ? K // has no parameters? then do strict matching
    : `${K}(${string})`; // accept key match but with args
}[keyof typeof alpineBinds];

declare module "react" {
  /** Extending the default HTML attributes to provide Alpine's directives */
  interface HTMLAttributes<T> extends AriaAttributes, DOMAttributes<T> {
    /** Provides auto completion, making sure I only input data that
     *  are already registered
     *  @see https://alpinejs.dev/directives/data
     */
    "x-data"?: keyof typeof alpineData;
    /** @see https://alpinejs.dev/directives/init */
    "x-init"?: string;
    /** @see https://alpinejs.dev/directives/show */
    "x-show"?: string;
    /** This provides auto completion, making sure I only input
     *  bindings that are already registered
     *  @see https://alpinejs.dev/directives/bind
     */
    "x-bind"?: AlpineBindPatterns;
    /** @see https://alpinejs.dev/directives/on */
    "x-on"?: string;
    /** @see https://alpinejs.dev/directives/text */
    "x-text"?: string;
    /** @see https://alpinejs.dev/directives/html */
    "x-html"?: string;
    /** @see https://alpinejs.dev/directives/model */
    "x-model"?: string;
    /** @see https://alpinejs.dev/directives/modelable */
    "x-modelable"?: string;
    /** @see https://alpinejs.dev/directives/for */
    "x-for"?: string;
    /** @see https://alpinejs.dev/directives/transition */
    "x-transition"?: string;
    /** @see https://alpinejs.dev/directives/effect */
    "x-effect"?: string;
    /** @see https://alpinejs.dev/directives/ignore */
    "x-ignore"?: string;
    /** @see https://alpinejs.dev/directives/ref */
    "x-ref"?: string;
    /** @see https://alpinejs.dev/directives/cloak */
    "x-cloak"?: string;
    /** @see https://alpinejs.dev/directives/teleport */
    "x-teleport"?: string;
    /** @see https://alpinejs.dev/directives/if */
    "x-if"?: string;
    /** @see https://alpinejs.dev/directives/id */
    "x-id"?: string;
  }
}

/** A hook to initialize an Alpine instance and its globals
 *  @see https://alpinejs.dev/essentials/lifecycle
 *  @see https://alpinejs.dev/globals/alpine-data
 *  @see https://alpinejs.dev/globals/alpine-bind
 */
const useAlpine = () => {
  const initialized = useRef(false);

  useEffect(() => {
    const init = async () => {
      // if Alpine exists on window globals, we skip
      // the initialization step
      if (initialized.current || window.Alpine) return;
      initialized.current = true;

      const { default: Alpine } = await import("alpinejs");

      // Registering data contexts, I prefer to do it this way
      // since doing it inline looks bad without formatting
      // and syntax highlighting capability
      Object.entries(alpineData).forEach(([name, data]) =>
        Alpine.data(name, data),
      );

      // We need to do this since doing namespaces such as "@click"
      // directly on the html gives us an ecmascript parsing error
      Object.entries(alpineBinds).forEach(([name, binds]) =>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        Alpine.bind(name, binds as any),
      );

      // Manually define an Alpine store
      // Object.entries(alpineStore).forEach(([name, store]) =>
      //   Alpine.store(name, store),
      // );

      Alpine.start();
    };

    init();
  }, []);
};

const CarouselNavigation = ({
  className,
  ...props
}: HTMLAttributes<HTMLButtonElement>) => {
  return (
    <button
      className={`bg-background/30 backdrop-blur-xs text-background text-sm p-3 rounded-full shadow-lg transition-all duration-200 hover:scale-105 active:scale-95 ${className}`}
      {...props}
    />
  );
};

const CarouselDot = ({ index }: { index: number }) => {
  return (
    <button
      x-bind={`dotIndicator(${index})`}
      className="size-2.5 rounded-full transition-all duration-300 text-sm"
    />
  );
};

/** Challenge A: Dynamic carousel integration using Alpine */
const DynamicCarousel = () => {
  useAlpine();

  const title = "Discover Leading Companies";
  const description = "Connect with innovative businesses across industries";

  return (
    <div
      x-data="carousel"
      x-bind="carouselContainer"
      className="flex flex-col items-center gap-2 size-full justify-center"
    >
      <div className="relative rounded-2xl overflow-hidden size-full">
        {/* eslint-disable-next-line @next/next/no-img-element*/}
        <img
          // initial image to show with index 1
          src="https://picsum.photos/800/400?random=1"
          x-bind="imgCarousel"
          // provides the default alt value,
          // this is going to be replaced by Alpine anyway
          alt="Carousel"
          height={400}
          className="object-cover size-full"
        />

        <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/20 to-transparent" />

        <div className="absolute bottom-6 left-0 right-0 p-8 text-white space-y-2">
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-bold text-balance">
            {title}
          </h2>
          <p className="text-md sm:text-xl text-white/90 text-pretty">
            {description}
          </p>
        </div>

        <CarouselNavigation
          className="hidden md:block absolute left-8 top-1/2 -translate-y-1/2"
          x-bind="prevCarousel"
        >
          <ChevronLeftIcon />
        </CarouselNavigation>

        <CarouselNavigation
          className="hidden md:block absolute right-8 top-1/2 -translate-y-1/2"
          x-bind="nextCarousel"
        >
          <ChevronRightIcon />
        </CarouselNavigation>

        <div className="absolute bottom-7 left-8 flex gap-2">
          {[1, 2, 3, 4, 5].map((index) => (
            <CarouselDot key={`dots-${index}`} index={index} />
          ))}
        </div>
      </div>

      <div className="flex md:hidden items-center gap-4 w-full">
        <CarouselNavigation
          className="inline-flex gap-2 justify-center w-full text-sm items-center rounded-xl py-2 font-semibold bg-foreground shadow-none"
          x-bind="prevCarousel"
        >
          <ChevronLeftIcon className="size-4" /> Previous
        </CarouselNavigation>

        <CarouselNavigation
          className="inline-flex gap-2 justify-center w-full text-sm items-center rounded-xl py-2 font-semibold bg-foreground shadow-none"
          x-bind="nextCarousel"
        >
          Next <ChevronRightIcon className="size-4" />
        </CarouselNavigation>
      </div>
    </div>
  );
};

type UseQueryReturn<T> =
  | {
      data: T;
      isLoading: false;
      isError: false;
      error: null;
    }
  | { data: null; isLoading: true; error: null; isError: false }
  | { data: null; isLoading: false; error: Error; isError: true };

interface Company {
  id: number;
  name: string;
  address: string;
  zip: string;
  country: string;
  employeeCount: string;
  industry: string;
  marketCap: number;
  domain: string;
  logo: string;
  ceoName: string;
}

const useQuery = <T,>(url: string) => {
  const [state, setState] = useState<UseQueryReturn<T>>({
    data: null,
    isLoading: true,
    error: null,
    isError: false,
  });

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      setState({ data: null, isLoading: true, error: null, isError: false });
      try {
        const response = await fetch(url, { signal: controller.signal });

        if (!response.ok) throw new Error(`Error! Status: ${response.status}`);

        const data = await response.json();

        setState({
          data,
          isLoading: false,
          isError: false,
          error: null,
        });
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        setState({
          data: null,
          isLoading: false,
          isError: true,
          error: error instanceof Error ? error : new Error("Unknown error"),
        });
      }
    };

    fetchData();
    return () => controller.abort();
  }, [url]);

  return state;
};

const companyTableColumns: Pick<
  Record<keyof Company, string>,
  "name" | "industry" | "country" | "ceoName"
> = {
  name: "Name",
  industry: "Industry",
  country: "Country",
  ceoName: "CEO Name",
};

/** Challenge B: Company list (table view) */
const CompanyList = () => {
  const { data, isLoading, isError, error } = useQuery<Company[]>(
    "https://json-placeholder.mock.beeceptor.com/companies",
  );

  if (isLoading)
    return (
      <div className="p-8 text-center space-y-4">
        <div className="animate-spin size-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
        <p className="text-muted-foreground">Loading companies...</p>
      </div>
    );

  if (isError)
    return (
      <div className="p-8 text-center text-destructive bg-destructive/10 rounded-xl">
        <p className="font-semibold">Failed to load data</p>
        <p className="text-sm opacity-80">{error.message}</p>
      </div>
    );

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-muted/50 border-b border-border">
              {Object.values(companyTableColumns).map((label) => (
                <th
                  key={`column-${label}`}
                  className="text-left py-4 px-6 font-semibold text-sm text-foreground uppercase"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.map((company, index) => (
              <tr
                key={company.id || index}
                className="hover:bg-muted/30 transition-colors duration-150"
              >
                <td className="py-4 px-6">
                  <span className="font-medium text-foreground">
                    {company.name}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <span className="inline-flex border items-center gap-1.5 px-3 py-1 text-accent-foreground bg-accent rounded-full text-sm font-medium">
                    {company.industry}
                  </span>
                </td>
                <td className="py-4 px-6">{company.country}</td>
                <td className="py-4 px-6">{company.ceoName}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="md:hidden divide-y divide-border">
        {data.map((company) => (
          <div key={company.id} className="p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="border p-2 rounded-lg bg-primary/10 text-primary">
                <BuildingIcon className="size-4" />
              </div>
              <div className="w-full">
                <div className="flex w-full justify-between items-center gap-4">
                  <h3 className="font-semibold text-foreground text-sm">
                    {company.name}
                  </h3>
                  <p className="text-sm font-semibold">{company.ceoName}</p>
                </div>
                <div className="flex w-full justify-between items-center gap-4 text-muted-foreground text-sm">
                  <p>{company.industry}</p>
                  <p>Based on {company.country}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const employeeSizeOptions = [
  { value: "1-50", label: "1-50 Employees" },
  { value: "51-200", label: "51-200 Employees" },
  { value: "200+", label: "200+ Employees" },
];

const FormLabel = ({ className, ...props }: React.ComponentProps<"label">) => {
  return (
    <label
      className={`text-sm font-semibold text-foreground ${className}`}
      {...props}
    />
  );
};

const FormTextInput = ({
  className,
  ...props
}: React.ComponentProps<"input">) => {
  return (
    <input
      type="text"
      className={`w-full pl-10 pr-4 py-3 border border-input rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all text-sm ${className}`}
      {...props}
    />
  );
};

const FormRadioInput = ({
  className,
  ...props
}: React.ComponentProps<"input">) => {
  return (
    <input
      type="radio"
      className={`size-4 text-primary border-input focus:ring-2 focus:ring-ring accent-primary cursor-pointer shrink-0 ${className}`}
      {...props}
    />
  );
};

const FormSelect = ({
  className,
  ...props
}: React.ComponentProps<"select">) => {
  return (
    <select
      className={`w-full px-10 py-3 border border-input rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all appearance-none cursor-pointer text-sm ${className}`}
      {...props}
    />
  );
};

const FormCheckboxInput = ({
  className,
  ...props
}: React.ComponentProps<"input">) => {
  return (
    <input
      type="checkbox"
      className={`size-4 text-primary border-input rounded focus:ring-2 focus:ring-ring accent-primary cursor-pointer shrink-0 ${className}`}
      {...props}
    />
  );
};

const FormField = ({ className, ...props }: React.ComponentProps<"div">) => {
  return <div className={`space-y-2 ${className}`} {...props} />;
};

/** Challenge C: Company registration form */
const CompanyRegistration = () => {
  return (
    <div className="space-y-4 sm:space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
          Register Your Company
        </h2>
        <p className="text-sm text-muted-foreground">
          Join our directory and connect with potential partners
        </p>
      </div>

      <div className="bg-card border border-border rounded-xl p-4 sm:p-6 lg:p-8">
        <form className="space-y-6">
          <FormField>
            <FormLabel
              htmlFor="companyName"
              className="text-sm font-semibold text-foreground"
            >
              Company Name <span className="text-destructive">*</span>
            </FormLabel>
            <div className="relative">
              <BuildingIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <FormTextInput
                id="companyName"
                placeholder="Enter your company name"
              />
            </div>
          </FormField>

          <FormField>
            <FormLabel
              htmlFor="industry"
              className="text-sm font-semibold text-foreground"
            >
              Industry Sector <span className="text-destructive">*</span>
            </FormLabel>
            <div className="relative">
              <BriefcaseIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
              <FormSelect id="industry">
                <option value="">Select an industry</option>
                <option value="technology">Technology</option>
                <option value="finance">Finance</option>
                <option value="healthcare">Healthcare</option>
                <option value="manufacturing">Manufacturing</option>
                <option value="retail">Retail</option>
                <option value="education">Education</option>
              </FormSelect>
              <ChevronRightIcon className="absolute right-3 top-1/2 -translate-y-1/2 size-5 text-muted-foreground rotate-90 pointer-events-none" />
            </div>
          </FormField>

          <FormField>
            <FormLabel className="text-sm font-semibold text-foreground">
              Employee Size <span className="text-destructive">*</span>
            </FormLabel>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {employeeSizeOptions.map((size) => (
                <FormLabel
                  key={size.value}
                  className="relative flex items-center gap-3 p-3 sm:p-4 border-2 border-input rounded-lg cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-all group"
                >
                  <FormRadioInput name="employeeSize" value={size.value} />
                  <UserIcon className="size-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                  <span className="text-sm font-medium text-foreground">
                    {size.label}
                  </span>
                </FormLabel>
              ))}
            </div>
          </FormField>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <FormField>
              <FormLabel htmlFor="email">
                Contact Email <span className="text-destructive">*</span>
              </FormLabel>
              <div className="relative">
                <MailIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <FormTextInput
                  type="email"
                  id="email"
                  placeholder="contact@company.com"
                />
              </div>
            </FormField>

            <FormField>
              <FormLabel
                htmlFor="headquarters"
                className="text-sm font-semibold text-foreground"
              >
                Headquarters City <span className="text-destructive">*</span>
              </FormLabel>
              <div className="relative">
                <MapPinIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <FormTextInput
                  id="headquarters"
                  placeholder="San Francisco, CA"
                />
              </div>
            </FormField>
          </div>

          <div className="flex items-center gap-3 px-1 bg-muted/30 rounded-lg">
            <FormCheckboxInput type="checkbox" id="terms" />
            <FormLabel
              htmlFor="terms"
              className="font-normal! text-sm text-foreground cursor-pointer leading-relaxed"
            >
              I agree to the{" "}
              <a href="#" className="text-primary font-medium hover:underline">
                Terms and Conditions
              </a>{" "}
              and{" "}
              <a href="#" className="text-primary font-medium hover:underline">
                Privacy Policy
              </a>
            </FormLabel>
          </div>

          <button className="w-full bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all duration-200">
            Submit Registration
          </button>
        </form>
      </div>
    </div>
  );
};

type PageTab = "list" | "register";

const TabButton = ({
  className,
  isActive,
  ...props
}: React.ComponentProps<"button"> & { isActive?: boolean }) => {
  return (
    <button
      className={`bg-background px-4 py-2 rounded-lg text-sm hover:bg-background/90 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 transition-all duration-200 ${isActive && "bg-primary text-primary-foreground hover:bg-primary/90"} ${className}`}
      {...props}
    />
  );
};

export default function Home() {
  const [tab, setTab] = useState<PageTab>("list");
  return (
    <div className="min-h-dvh">
      <header className="w-full border-b sticky top-0 bg-background/80 backdrop-blur-sm z-10">
        <div className="flex items-center gap-4 justify-between max-w-6xl mx-auto px-6 py-3">
          <p className="font-medium text-lg">Xobobob FE</p>

          <div className="flex items-center gap-2">
            <TabButton isActive={tab === "list"} onClick={() => setTab("list")}>
              Companies
            </TabButton>
            <TabButton
              isActive={tab === "register"}
              onClick={() => setTab("register")}
            >
              Register
            </TabButton>
          </div>
        </div>
      </header>

      <main className="flex flex-col gap-6 py-8 px-6 max-w-6xl mx-auto">
        <Activity mode={tab === "list" ? "visible" : "hidden"}>
          <DynamicCarousel />
          <CompanyList />
        </Activity>
        <Activity mode={tab === "register" ? "visible" : "hidden"}>
          <CompanyRegistration />
        </Activity>
      </main>
    </div>
  );
}

const ChevronRightIcon = (props: React.ComponentProps<"svg">) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
};

const ChevronLeftIcon = (props: React.ComponentProps<"svg">) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
};

const BuildingIcon = (props: React.ComponentProps<"svg">) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 10h.01" />
      <path d="M12 14h.01" />
      <path d="M12 6h.01" />
      <path d="M16 10h.01" />
      <path d="M16 14h.01" />
      <path d="M16 6h.01" />
      <path d="M8 10h.01" />
      <path d="M8 14h.01" />
      <path d="M8 6h.01" />
      <path d="M9 22v-3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" />
      <rect x="4" y="2" width="16" height="20" rx="2" />
    </svg>
  );
};

const BriefcaseIcon = (props: React.ComponentProps<"svg">) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      <rect width="20" height="14" x="2" y="6" rx="2" />
    </svg>
  );
};

const UserIcon = (props: React.ComponentProps<"svg">) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
};

const MapPinIcon = (props: React.ComponentProps<"svg">) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
};

const MailIcon = (props: React.ComponentProps<"svg">) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" />
      <rect x="2" y="4" width="20" height="16" rx="2" />
    </svg>
  );
};
