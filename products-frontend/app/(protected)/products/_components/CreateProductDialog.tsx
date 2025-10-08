import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useCreateProduct } from "@/hooks/useProducts";
import { toast } from "sonner";
import { getErrorMessage } from "@/lib/utils";

const schema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters long"),
  description: z
    .string()
    .min(3, "Description must be at least 3 characters long"),
  price: z.number().nonnegative(),
  stock: z.number().nonnegative(),
});

type FormIn = {
  name: string;
  description: string;
  price: number;
  stock: number;
};

type FormOut = z.infer<typeof schema>;

interface CreateProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CreateProductDialog = ({
  open,
  onOpenChange,
}: CreateProductDialogProps) => {
  const form = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver<FormIn, unknown, FormOut>(schema),
    defaultValues: {
      name: "",
      description: "",
      price: 0,
      stock: 0,
    },
  });

  const createMut = useCreateProduct();

  const onSubmit = async (values: FormOut) => {
    try {
      await createMut.mutateAsync({
        name: values.name.trim(),
        description: values.description.trim(),
        price: values.price,
        stock: values.stock,
      });

      form.reset();
      toast.success("Product created successfully");
      onOpenChange(false);
    } catch (e: unknown) {
      const errorMsg = getErrorMessage(e);
      toast.error(errorMsg);
      console.error(errorMsg);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Product</DialogTitle>
          <DialogDescription>
            This is where you create products
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField<FormIn>
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <Input placeholder="Product Name" {...field} />
                  <FormDescription>
                    Enter the name of the product
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <Textarea placeholder="Product Description" {...field} />
                  <FormDescription>
                    Enter the description of the product
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField<FormIn>
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Price</FormLabel>
                  <Input
                    type="number"
                    inputMode="numeric"
                    step="1"
                    min={0}
                    value={field.value ?? ""}
                    onChange={(e) => field.onChange(e.target.value)}
                    onBlur={field.onBlur}
                    name={field.name}
                    ref={field.ref}
                    placeholder="e.g. 5"
                  />
                  <FormDescription>Price of product</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField<FormIn>
              control={form.control}
              name="stock"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Stock</FormLabel>
                  <Input
                    type="number"
                    inputMode="numeric"
                    step="1"
                    min={0}
                    value={field.value ?? ""}
                    onChange={(e) => field.onChange(e.target.value)}
                    onBlur={field.onBlur}
                    name={field.name}
                    ref={field.ref}
                    placeholder="e.g. 5"
                  />
                  <FormDescription>Stock of product</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={createMut.isPending}>
              {createMut.isPending ? "Creating..." : "Create"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateProductDialog;
