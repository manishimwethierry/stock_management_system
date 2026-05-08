const Supplier = require('../models/Supplier');

class SupplierController {
    static async getAllSuppliers(req, res) {
        try {
            const suppliers = await Supplier.findAll();
            res.render('admin/suppliers', {
                title: 'Manage Suppliers - Thierry Tech Solution',
                suppliers
            });
        } catch (error) {
            console.error('Get suppliers error:', error);
            req.flash('error', 'Failed to load suppliers');
            res.redirect('/admin/dashboard');
        }
    }

    static async getAddSupplier(req, res) {
        res.render('admin/add-supplier', {
            title: 'Add Supplier - Thierry Tech Solution'
        });
    }

    static async postAddSupplier(req, res) {
        try {
            const { name, contact_person, email, phone, address } = req.body;
            
            if (!name) {
                req.flash('error', 'Supplier name is required');
                return res.redirect('/admin/suppliers/add');
            }

            await Supplier.create({ name, contact_person, email, phone, address });
            req.flash('success', `Supplier "${name}" added successfully!`);
            res.redirect('/admin/suppliers');
        } catch (error) {
            console.error('Add supplier error:', error);
            req.flash('error', 'Failed to add supplier');
            res.redirect('/admin/suppliers/add');
        }
    }

    static async getEditSupplier(req, res) {
        try {
            const supplier = await Supplier.findById(req.params.id);
            if (!supplier) {
                req.flash('error', 'Supplier not found');
                return res.redirect('/admin/suppliers');
            }
            res.render('admin/edit-supplier', {
                title: 'Edit Supplier - Thierry Tech Solution',
                supplier
            });
        } catch (error) {
            console.error('Get edit supplier error:', error);
            req.flash('error', 'Failed to load supplier');
            res.redirect('/admin/suppliers');
        }
    }

    static async postEditSupplier(req, res) {
        try {
            const { id } = req.params;
            const { name, contact_person, email, phone, address } = req.body;
            
            await Supplier.update(id, { name, contact_person, email, phone, address });
            req.flash('success', `Supplier "${name}" updated successfully!`);
            res.redirect('/admin/suppliers');
        } catch (error) {
            console.error('Edit supplier error:', error);
            req.flash('error', 'Failed to update supplier');
            res.redirect(`/admin/suppliers/edit/${req.params.id}`);
        }
    }

    static async deleteSupplier(req, res) {
        try {
            const { id } = req.params;
            const supplier = await Supplier.findById(id);
            
            if (!supplier) {
                req.flash('error', 'Supplier not found');
                return res.redirect('/admin/suppliers');
            }

            await Supplier.delete(id);
            req.flash('success', `Supplier "${supplier.name}" deleted successfully!`);
            res.redirect('/admin/suppliers');
        } catch (error) {
            console.error('Delete supplier error:', error);
            req.flash('error', 'Failed to delete supplier');
            res.redirect('/admin/suppliers');
        }
    }
}

module.exports = SupplierController;

