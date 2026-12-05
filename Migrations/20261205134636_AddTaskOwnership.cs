using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TaskFlow.Api.Migrations;

/// <inheritdoc />
public partial class _20261205134636_AddTaskOwnership : Migration
{
    /// <inheritdoc />
   
protected override void Up(MigrationBuilder migrationBuilder)
{
    // 1. Add UserId as nullable temporarily.
    migrationBuilder.AddColumn<string>(
        name: "UserId",
        table: "Tasks",
        type: "text",
        nullable: true
    );

    // 2. Retrieve the existing test user's ID and assign
    // it to all existing tasks.
    migrationBuilder.Sql(
        """
        DO $$
        DECLARE
            test_user_id text;
        BEGIN
            SELECT "Id"
            INTO test_user_id
            FROM "AspNetUsers"
            WHERE "Email" = 'testuser@example.com';

            IF test_user_id IS NULL THEN
                RAISE EXCEPTION 'Test user testuser@example.com was not found.';
            END IF;

            UPDATE "Tasks"
            SET "UserId" = test_user_id
            WHERE "UserId" IS NULL;
        END $$;
        """
    );

    // 3. Make UserId required.
    migrationBuilder.AlterColumn<string>(
        name: "UserId",
        table: "Tasks",
        type: "text",
        nullable: false,
        oldClrType: typeof(string),
        oldType: "text",
        oldNullable: true
    );

    // 4. Create an index for UserId.
    migrationBuilder.CreateIndex(
        name: "IX_Tasks_UserId",
        table: "Tasks",
        column: "UserId"
    );

    // 5. Create the foreign key.
    migrationBuilder.AddForeignKey(
        name: "FK_Tasks_AspNetUsers_UserId",
        table: "Tasks",
        column: "UserId",
        principalTable: "AspNetUsers",
        principalColumn: "Id",
        onDelete: ReferentialAction.Cascade
    );
}


    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropForeignKey(
            name: "FK_Tasks_AspNetUsers_UserId",
            table: "Tasks");

        migrationBuilder.DropIndex(
            name: "IX_Tasks_UserId",
            table: "Tasks");

        migrationBuilder.DropColumn(
            name: "UserId",
            table: "Tasks");
    }
}
