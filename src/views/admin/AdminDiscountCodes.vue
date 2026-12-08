<template>
    <div class="container mx-auto">
        <div class="flex justify-between items-center mb-4">
            <h2 class="text-2xl font-bold">Coupons</h2>
            <button
                @click="openCreateModal"
                class="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded"
            >
                Create coupon
            </button>
        </div>

        <p class="mb-4 text-gray-600">The most recently saved active coupon appears in the welcome popup when customers sign in. Future and expired coupons are hidden.</p>
        <p v-if="errorMessage && !showModal && !couponToDelete" role="alert" class="mb-4 text-red-600">{{ errorMessage }}</p>
        <p v-if="!discountCodes.length" class="mb-4 text-gray-600">No coupons yet. Create a code and set the percentage off to get started.</p>
        <Table :headers="discountCodeHeaders" :items="discountCodeRows" :total-items="discountCodes.length">
            <template #actions="{ item }">
                <div class="flex items-center space-x-2">
                    <button
                        @click="editDiscountCode(item)"
                        class="text-blue-500 hover:text-blue-700"
                    >
                        Edit
                    </button>
                    <button
                        type="button"
                        @click="openDeleteModal(item)"
                        class="text-red-500 hover:text-red-700"
                    >
                        Delete
                    </button>
                </div>
            </template>
        </Table>

        <Modal :show="showModal" @close="closeModal">
            <template #header>
                <h3 class="text-lg font-medium leading-6 text-gray-900">
                    {{
                        editingDiscountCode
                            ? "Edit Discount Code"
                            : "Create Discount Code"
                    }}
                </h3>
            </template>

            <p v-if="errorMessage" role="alert" class="mb-4 text-red-600">{{ errorMessage }}</p>
            <DiscountCodeForm
                :discountCode="editingDiscountCode"
                :saving="saving"
                :existing-codes="discountCodes.map((coupon) => coupon.code)"
                :categories="categories"
                @save="saveDiscountCode"
                @cancel="closeModal"
            />
        </Modal>

        <Modal :show="Boolean(couponToDelete)" @close="closeDeleteModal">
            <template #header>Delete coupon</template>
            <p>Delete coupon <strong>{{ couponToDelete?.code }}</strong>?</p>
            <p v-if="errorMessage" role="alert" class="mt-3 text-red-600">{{ errorMessage }}</p>
            <template #footer>
                <button type="button" :disabled="deleting" class="rounded px-4 py-2" @click="closeDeleteModal">Cancel</button>
                <button type="button" :disabled="deleting" class="rounded bg-red-700 px-4 py-2 font-semibold text-white disabled:opacity-50" @click="deleteDiscountCode">
                    {{ deleting ? "Deleting…" : "Delete coupon" }}
                </button>
            </template>
        </Modal>
    </div>
</template>

<script setup>
import { computed, ref, onMounted } from "vue";
import axios from "axios";
import Modal from "../../components/Modal.vue";
import DiscountCodeForm from "../../components/admin/DiscountCodeForm.vue";
import Table from "../../components/admin/Table.vue";
import { activeLeafCategories, collectionCategories, copyDefaultCategories } from "../../config/catalog";

const discountCodes = ref([]);
const discountCodeRows = computed(() => discountCodes.value.map((coupon) => ({
    ...coupon,
    categoryLabel: coupon.category || "All categories",
})));
const categoryCatalog = ref(copyDefaultCategories());
const categories = computed(() => {
    const collectionIds = new Set(collectionCategories(categoryCatalog.value).map((category) => category.id));
    return activeLeafCategories(categoryCatalog.value).filter((category) => !collectionIds.has(category.id));
});
const showModal = ref(false);
const editingDiscountCode = ref(null);
const saving = ref(false);
const couponToDelete = ref(null);
const deleting = ref(false);
const errorMessage = ref("");

const discountCodeHeaders = ref([
    { title: "ID", key: "id" },
    { title: "Code", key: "code" },
    { title: "Category", key: "categoryLabel" },
    { title: "Type", key: "type" },
    { title: "Value", key: "value" },
    { title: "Valid From", key: "validFrom" },
    { title: "Valid Until", key: "validUntil" },
    { title: "Active", key: "isActive" },
    { title: "Actions", key: "actions" },
]);

onMounted(async () => {
    await Promise.all([fetchDiscountCodes(), fetchCategories()]);
});

async function fetchCategories() {
    try {
        const response = await axios.get("/contents/categories");
        const catalog = response.data.content?.categories;
        if (Array.isArray(catalog)) categoryCatalog.value = catalog;
    } catch (error) {
        console.error("Error fetching coupon categories:", error);
    }
}

async function fetchDiscountCodes() {
    try {
        const response = await axios.get("/discountcodes");
        discountCodes.value = response.data;
    } catch (error) {
        console.error("Error fetching discount codes:", error);
        errorMessage.value = "Could not load coupons. Please refresh and try again.";
    }
}

function openCreateModal() {
    editingDiscountCode.value = null;
    showModal.value = true;
}

function editDiscountCode(discountCode) {
    editingDiscountCode.value = { ...discountCode };
    showModal.value = true;
}

async function saveDiscountCode(discountCodeData) {
    if (saving.value) return;
    saving.value = true;
    errorMessage.value = "";
    try {
        if (editingDiscountCode.value) {
            await axios.put(
                `/discountcodes/${editingDiscountCode.value.id}`,
                discountCodeData,
            );
        } else {
            await axios.post("/discountcodes", discountCodeData);
        }
        await fetchDiscountCodes();
        showModal.value = false;
    } catch (error) {
        console.error("Error saving discount code:", error);
        errorMessage.value = error.response?.data?.error || "Could not save coupon. Please try again.";
    } finally {
        saving.value = false;
    }
}

function openDeleteModal(coupon) {
    errorMessage.value = "";
    couponToDelete.value = coupon;
}

function closeDeleteModal() {
    if (deleting.value) return;
    couponToDelete.value = null;
    errorMessage.value = "";
}

async function deleteDiscountCode() {
    if (!couponToDelete.value || deleting.value) return;
    const { id } = couponToDelete.value;
    deleting.value = true;
    errorMessage.value = "";

    try {
        await axios.delete(`/discountcodes/${id}`);
    } catch (error) {
        if (error.response?.status !== 404 || error.response?.data?.message !== "Discount code not found") {
            console.error("Error deleting discount code:", error);
            errorMessage.value = error.response?.data?.error || "Could not delete coupon. Please try again.";
            return;
        }
    } finally {
        deleting.value = false;
    }

    discountCodes.value = discountCodes.value.filter((coupon) => coupon.id !== id);
    closeDeleteModal();
}

function closeModal() {
    if (saving.value) return;
    showModal.value = false;
}
</script>
